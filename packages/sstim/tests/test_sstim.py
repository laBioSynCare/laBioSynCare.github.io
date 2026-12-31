#!/usr/bin/env python3
"""Tests for the sstim client package.

Offline by design. Everything resolves against the frozen manifest of the most
recent release (RELEASE below) and the live manifest in this repository, so the
suite proves the resolver against real published manifests without a network
call that could fail for reasons having nothing to do with the code.

The network paths that cannot be exercised offline (release discovery from the
stable IRI, checksum verification of fetched bytes) are covered by asserting the
behaviour that guards them: a wrong checksum is refused, and an unreachable
cache in offline mode raises rather than silently fetching.
"""

from __future__ import annotations

from pathlib import Path
import hashlib
import json
import os
import sys
import ssl
import tempfile
import unittest
from unittest import mock
import urllib.error

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "packages" / "sstim" / "src"))

import sstim  # noqa: E402
from sstim._resolve import Closure, Module, SstimError, _cached, _fetch  # noqa: E402

# The most recent frozen release. Move it when the next one is cut; test_session.py
# and the JavaScript suites name the same release.
RELEASE = "0.22.0"
FROZEN = ROOT / "static" / "ontology" / RELEASE / "manifest.json"
LIVE = ROOT / "static" / "ontology" / "manifest.json"
EXAMPLES = ROOT / "examples"


class ResolveTest(unittest.TestCase):
    def test_resolves_every_profile_from_a_frozen_manifest(self):
        for name in ("kernel", "core", "core-plus", "full"):
            closure = sstim.resolve_profile(name, manifest=FROZEN)
            self.assertEqual(closure.profile, name)
            self.assertEqual(closure.version, RELEASE)
            self.assertEqual(closure.status, "released")
            self.assertFalse(closure.is_development)
            self.assertTrue(closure.semantic_modules)

    def test_profiles_nest(self):
        """Core contains Kernel, Core Plus contains Core, Full contains them."""
        ids = {
            name: {m.id for m in sstim.resolve_profile(name, manifest=FROZEN).semantic_modules}
            for name in ("kernel", "core", "core-plus", "full")
        }
        self.assertTrue(ids["kernel"] < ids["core"] < ids["core-plus"] < ids["full"])

    def test_kernel_publishes_no_shapes(self):
        """ADR 0045: a discovery entry point, not a validation contract."""
        self.assertEqual(sstim.resolve_profile("kernel", manifest=FROZEN).shape_modules, [])

    def test_unknown_profile_names_the_real_ones(self):
        with self.assertRaises(sstim.SstimError) as caught:
            sstim.resolve_profile("enormous", manifest=FROZEN)
        self.assertIn("core-plus", str(caught.exception))

    def test_live_manifest_is_a_development_line(self):
        """The guard that stops an unpinned publish. If this ever fails because
        the live line was released in place, the default resolution path needs
        rethinking, not this assertion deleting.

        One window is legitimate and designed: between release-prepare and
        release-open-dev the live line *is* the release being frozen, and says
        so. 0.18.0 was the first release this test met, and it failed there.
        What tells that window apart from a line released in place is what
        release-prepare writes: an immutable release record naming its own
        version, and a versioned URL under it on every module. A line merely
        flipped to "released" carries neither, so it still fails here."""
        closure = sstim.resolve_profile("core", manifest=LIVE)
        if closure.is_development:
            return
        manifest = json.loads(LIVE.read_text(encoding="utf-8"))
        base = (manifest.get("immutableRelease") or {}).get("baseUrl")
        self.assertEqual(base, f"{closure.version_iri}/")
        for module in manifest["modules"]:
            versioned = module.get("publication", {}).get("versionedUrl", "")
            self.assertTrue(versioned.startswith(base), module["id"])

    def test_version_iri_is_the_citable_one(self):
        closure = sstim.resolve_profile("core", manifest=FROZEN)
        self.assertEqual(closure.version_iri, f"https://w3id.org/sstim/{RELEASE}")


class IntegrityTest(unittest.TestCase):
    def test_wrong_checksum_is_refused(self):
        """The whole point of carrying checksums: bytes that are not the bytes
        the manifest describes must stop the run, not validate the user's data
        against a graph that is not SSTIM."""
        with self.assertRaises(sstim.SstimError) as caught:
            _cached(
                f"https://w3id.org/sstim/{RELEASE}/sstim-core.ttl",
                hashlib.sha256(b"not the module").hexdigest(),
                offline=True,
            )
        self.assertIn("not cached", str(caught.exception))

    def test_offline_refuses_to_fetch(self):
        closure = Closure(
            profile="core", version=RELEASE, status="released", source="test",
            modules=[Module(id="x", url="https://example.invalid/x.ttl",
                            sha256="0" * 64, graph_iri=None, is_shapes=False)],
        )
        with self.assertRaises(sstim.SstimError):
            closure.read(offline=True)


class OfflineTest(unittest.TestCase):
    """A run pinned to a release works with no network once that release is
    cached: modules by checksum, and the frozen manifest by version, since a
    released manifest never changes. The cache here is primed from this
    checkout's frozen directory of the most recent release, whose files hash
    to what its manifest says, so nothing is fetched."""

    def setUp(self):
        self.cache = tempfile.TemporaryDirectory()
        self.previous = os.environ.get("XDG_CACHE_HOME")
        os.environ["XDG_CACHE_HOME"] = self.cache.name

    def tearDown(self):
        if self.previous is None:
            os.environ.pop("XDG_CACHE_HOME", None)
        else:
            os.environ["XDG_CACHE_HOME"] = self.previous
        self.cache.cleanup()

    def prime(self, version: str) -> None:
        frozen = ROOT / "static" / "ontology" / version
        document = json.loads((frozen / "manifest.json").read_text(encoding="utf-8"))
        base = Path(self.cache.name) / "sstim"
        (base / "manifests").mkdir(parents=True)
        (base / "manifests" / f"{version}.json").write_text(json.dumps(document), encoding="utf-8")
        for module in document["modules"]:
            sha = module["source"]["sha256"]
            (base / sha[:2]).mkdir(exist_ok=True)
            (base / sha[:2] / sha).write_bytes((frozen / module["runtime"]["url"]).read_bytes())

    def test_unpinned_offline_says_how_to_fix_it(self):
        with self.assertRaises(sstim.SstimError) as caught:
            sstim.resolve_profile("core", offline=True)
        self.assertIn("Pass a version", str(caught.exception))

    def test_pinned_but_uncached_refuses_rather_than_fetch(self):
        with self.assertRaises(sstim.SstimError) as caught:
            sstim.resolve_profile("core", version=RELEASE, offline=True)
        self.assertIn("not cached", str(caught.exception))

    def test_a_pinned_cached_release_validates_with_no_network(self):
        self.prime(RELEASE)
        report = sstim.validate(EXAMPLES / "04-session-full.ttl", profile="full",
                                version=RELEASE, offline=True)
        self.assertTrue(report.ok, str(report))
        self.assertEqual(report.version_iri, f"https://w3id.org/sstim/{RELEASE}")


class ValidateTest(unittest.TestCase):
    def test_every_shipped_example_passes_its_own_profile(self):
        # The examples follow the development line, which can lead the most
        # recent release: example 01 stated its signal's frequency with hzMin
        # and hzMax before 0.21.0 made them Core terms (ADR 0067). So they are
        # held to the live manifest, not to RELEASE.
        cases = {
            "01-stimulus-core.ttl": "core",
            "02-stimulus-core-plus.ttl": "core-plus",
            "03-protocol-full.ttl": "full",
            "04-session-full.ttl": "full",
        }
        for filename, profile in cases.items():
            with self.subTest(example=filename):
                report = sstim.validate(
                    EXAMPLES / filename, profile=profile, manifest=LIVE
                )
                self.assertTrue(report.ok, str(report))

    def test_missing_regime_fails_conformance(self):
        report = sstim.validate(
            """
            @prefix ex: <https://example.org/s/> .
            @prefix sstim: <https://w3id.org/sstim#> .
            @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
            ex:s a sstim:StimulusSpecification ; rdfs:label "no regime"@en .
            """,
            profile="core", manifest=FROZEN,
        )
        self.assertFalse(report.conforms)
        self.assertFalse(report.ok)

    def test_core_plus_term_is_out_of_the_core_closure(self):
        """The check SHACL cannot make: shapes say nothing about a predicate
        they have never heard of, so this file conforms and is still wrong."""
        turtle = """
        @prefix ex: <https://example.org/s/> .
        @prefix sstim: <https://w3id.org/sstim#> .
        @prefix sstim-ex: <https://w3id.org/sstim/exposure#> .
        @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
        ex:s a sstim:StimulusSpecification ;
            rdfs:label "claims core"@en ;
            sstim:stimulusRegime "determinate" ;
            sstim:hasStimulusChannel ex:ch .
        ex:ch a sstim-ex:StimulusChannel ;
            rdfs:label "a calibrated channel"@en ;
            sstim:soundPressureLevelDb 60.0 .
        """
        core = sstim.validate(turtle, profile="core", manifest=FROZEN)
        self.assertTrue(core.conforms, "shapes alone do not catch this")
        self.assertIn("https://w3id.org/sstim#soundPressureLevelDb", core.undefined)
        self.assertFalse(core.ok)

        wider = sstim.validate(turtle, profile="core-plus", manifest=FROZEN)
        self.assertTrue(wider.ok, str(wider))

    def test_minting_in_the_sstim_namespace_is_refused(self):
        report = sstim.validate(
            """
            @prefix sstim: <https://w3id.org/sstim#> .
            @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
            <https://w3id.org/sstim#MyClass> a sstim:StimulusSpecification ;
                rdfs:label "mine now"@en ;
                sstim:stimulusRegime "determinate" .
            """,
            profile="core", manifest=FROZEN,
        )
        self.assertEqual(report.minted, ["https://w3id.org/sstim#MyClass"])
        self.assertFalse(report.ok)

    def test_report_is_falsy_when_it_failed(self):
        report = sstim.validate(
            EXAMPLES / "01-stimulus-core.ttl", profile="core", manifest=LIVE
        )
        self.assertTrue(report)
        report.minted = ["https://w3id.org/sstim#X"]
        self.assertFalse(report)

    def test_missing_file_is_named(self):
        with self.assertRaises(sstim.SstimError):
            sstim.validate(ROOT / "nope.ttl", profile="core", manifest=FROZEN)


class CliTest(unittest.TestCase):
    def test_validate_exit_codes(self):
        from sstim.cli import main
        ok = main(["validate", str(EXAMPLES / "01-stimulus-core.ttl"),
                   "--profile", "core", "--manifest", str(LIVE)])
        self.assertEqual(ok, 0)

    def test_unknown_profile_exits_two(self):
        from sstim.cli import main
        self.assertEqual(
            main(["modules", "--profile", "core", "--manifest", "/nonexistent.json"]), 2
        )


class CertificateMessageTest(unittest.TestCase):
    def message(self, error, platform):
        with mock.patch("urllib.request.urlopen", side_effect=error), \
                mock.patch("sys.platform", platform), \
                self.assertRaises(SstimError) as caught:
            _fetch("https://w3id.org/sstim")
        return str(caught.exception)

    def test_missing_certificates_name_both_remedies_on_macos(self):
        # urllib wraps the TLS error; a proxy or an older Python may not.
        cause = ssl.SSLCertVerificationError("CERTIFICATE_VERIFY_FAILED")
        for error in (urllib.error.URLError(cause), cause):
            text = self.message(error, "darwin")
            self.assertIn("Install Certificates.command", text)
            self.assertIn("SSL_CERT_FILE=/etc/ssl/cert.pem", text)

    def test_other_platforms_are_not_sent_to_a_macos_script(self):
        text = self.message(urllib.error.URLError(ssl.SSLCertVerificationError("x")), "linux")
        self.assertNotIn("Install Certificates", text)
        self.assertIn("SSL_CERT_FILE", text)

    def test_other_network_errors_carry_no_certificate_advice(self):
        text = self.message(urllib.error.URLError("timed out"), "darwin")
        self.assertNotIn("SSL_CERT_FILE", text)


if __name__ == "__main__":
    unittest.main(verbosity=2)
