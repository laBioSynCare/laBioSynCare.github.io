"""Resolve an SSTIM profile closure from a manifest, never from a directory listing.

The manifest is the authoritative answer to "which files make up this profile".
A directory listing is not: it cannot distinguish a semantic module from a shape
module, it says nothing about dependency order, and it happily includes files a
profile does not contain. Reconstructing a closure by listing is the documented
way to get this wrong, so this module has no code path that can.

Two traps are handled here on the adopter's behalf.

**An unversioned route pins nothing.** Until ADR 0060 went live on 2026-10-05,
`https://w3id.org/sstim/manifest` even answered with the mutable line (a `-dev`
version, status `development`) while the RDF at `https://w3id.org/sstim`
answered with the newest frozen release. Every unversioned route now serves that
release, but it moves when the next one is cut. So an unpinned call here
resolves the release explicitly: read `owl:versionIRI` from the stable IRI, then
fetch that version's manifest.

**A fetch is not a guarantee.** Every module the manifest lists carries a
sha256, and the bytes served are checked against it. A truncated download, a
proxy that helpfully rewrote something, or a substituted file fails loudly
instead of validating the user's data against a graph that is not SSTIM.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import hashlib
import json
import os
import re
import ssl
import sys
import urllib.request

STABLE_IRI = "https://w3id.org/sstim"
TERM_NAMESPACE = "https://w3id.org/sstim"
VERSION_IRI = re.compile(r"owl:versionIRI\s+<https://w3id\.org/sstim/([0-9]+\.[0-9]+\.[0-9]+)>")
USER_AGENT = "sstim-python (+https://w3id.org/sstim)"
TIMEOUT = 60


class SstimError(RuntimeError):
    """Anything that should stop an adopter rather than be worked around."""


@dataclass(frozen=True)
class Module:
    """One module of a profile closure, with the bytes it is supposed to have."""

    id: str
    url: str
    sha256: str
    graph_iri: str | None
    is_shapes: bool


def _certificate_help(error: BaseException) -> str:
    """What to do when Python found no certificate it can check a server against.

    Python from python.org on macOS ships without any until a script beside it is
    run, and the error it raises names neither that script nor the variable that
    works around it.
    """
    reason = getattr(error, "reason", None)
    if not any(isinstance(e, ssl.SSLCertVerificationError) for e in (error, reason)):
        return ""
    if sys.platform != "darwin":
        return ("\nPython could not verify the server's certificate. If your certificates are "
                "in a bundle Python does not know, name it in the SSL_CERT_FILE variable.")
    return ("\nPython could not verify the server's certificate. Python from python.org has no "
            "certificates until you run `Install Certificates.command`, in its folder in "
            "Applications, once. Or name a bundle for this command: "
            "SSL_CERT_FILE=/etc/ssl/cert.pem")


def _fetch(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            return response.read()
    except Exception as error:  # network, TLS, HTTP, DNS: all the same to a caller
        raise SstimError(f"could not fetch {url}: {error}{_certificate_help(error)}") from error


def latest_release() -> str:
    """The newest frozen release, read from the stable IRI rather than assumed.

    Deliberately not a constant in this file. A pinned default would go stale
    the day after a release and would be wrong in the direction nobody checks.
    """
    document = _fetch(STABLE_IRI).decode("utf-8", errors="replace")
    match = VERSION_IRI.search(document)
    if not match:
        raise SstimError(
            f"{STABLE_IRI} served a document declaring no owl:versionIRI, so the "
            "current release could not be determined. Pass an explicit version."
        )
    return match.group(1)


def cache_dir() -> Path:
    base = os.environ.get("XDG_CACHE_HOME") or (Path.home() / ".cache")
    return Path(base) / "sstim"


def _cached(url: str, sha256: str, *, offline: bool = False) -> bytes:
    """Return the bytes for a module, from cache when they are already correct.

    The cache is keyed by checksum, so a cache entry cannot be stale: if the
    manifest asks for different bytes, it is a different key.
    """
    path = cache_dir() / sha256[:2] / sha256
    if path.is_file():
        body = path.read_bytes()
        if hashlib.sha256(body).hexdigest() == sha256:
            return body
    if offline:
        raise SstimError(f"offline, and {url} is not cached")

    body = _fetch(url)
    actual = hashlib.sha256(body).hexdigest()
    if actual != sha256:
        raise SstimError(
            f"{url} served bytes the manifest does not describe.\n"
            f"  manifest sha256: {sha256}\n"
            f"  served sha256:   {actual}\n"
            "Refusing to continue: validating against an unverified graph would "
            "report conformance to something that is not SSTIM."
        )
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(body)
    except OSError:
        pass  # an unwritable cache is a slow run, not a failure
    return body


@dataclass
class Closure:
    """A profile's modules, resolved and ready to load."""

    profile: str
    version: str
    status: str
    modules: list[Module]
    source: str
    local_root: Path | None = None
    term_namespaces: tuple[str, ...] = ()

    @property
    def shape_modules(self) -> list[Module]:
        return [m for m in self.modules if m.is_shapes]

    @property
    def semantic_modules(self) -> list[Module]:
        return [m for m in self.modules if not m.is_shapes]

    @property
    def version_iri(self) -> str:
        return f"{STABLE_IRI}/{self.version}"

    @property
    def is_development(self) -> bool:
        return self.status != "released" or self.version.endswith("-dev")

    def read(self, *, offline: bool = False) -> dict[str, bytes]:
        """Fetch every module, checksum-verified, keyed by module id."""
        if self.local_root is not None:
            return {
                m.id: (self.local_root / m.url).read_bytes() for m in self.modules
            }
        return {m.id: _cached(m.url, m.sha256, offline=offline) for m in self.modules}


def _load_manifest(
    version: str | None, manifest: str | Path | None, *, offline: bool = False
) -> tuple[dict, str, Path | None]:
    if manifest is not None:
        path = Path(manifest)
        if not path.is_file():
            raise SstimError(f"no manifest at {path}")
        return json.loads(path.read_text(encoding="utf-8")), str(path), path.parent

    if version is None:
        if offline:
            raise SstimError(
                "offline, and no version given: which release is newest can only "
                "be read from the network. Pass a version to use a cached one."
            )
        version = latest_release()
    url = f"{STABLE_IRI}/{version}/manifest"

    # A frozen release's manifest never changes, so it is cached by version,
    # and a pinned run works offline once it has run online. A development
    # line's manifest does change, so it is never cached.
    path = cache_dir() / "manifests" / f"{version}.json"
    if path.is_file():
        return json.loads(path.read_text(encoding="utf-8")), url, None
    if offline:
        raise SstimError(f"offline, and the {version} manifest is not cached")
    body = _fetch(url)
    document = json.loads(body.decode("utf-8"))
    if document.get("suite", {}).get("status") == "released" and not version.endswith("-dev"):
        try:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(body)
        except OSError:
            pass  # an unwritable cache is a slow run, not a failure
    return document, url, None


def resolve_profile(
    profile: str = "core",
    *,
    version: str | None = None,
    manifest: str | Path | None = None,
    offline: bool = False,
) -> Closure:
    """Resolve one profile's closure.

    With no version, the newest frozen release is used, not the development
    line. Pass `manifest=` to resolve against a local checkout or a frozen
    release directory, which needs no network at all. `offline=True` resolves
    a pinned version from the cache and fails rather than fetch.
    """
    document, source, root = _load_manifest(version, manifest, offline=offline)
    suite = document.get("suite", {})
    profiles = {p["id"]: p for p in document.get("profiles", [])}
    if profile not in profiles:
        raise SstimError(
            f"no profile '{profile}' in {source}. "
            f"Available: {', '.join(sorted(profiles))}"
        )

    entry = profiles[profile]
    modules = {m["id"]: m for m in document.get("modules", [])}
    resolved: list[Module] = []
    for module_id in list(entry.get("modules", [])) + list(entry.get("shapeModules", [])):
        record = modules.get(module_id)
        if record is None:
            raise SstimError(f"manifest lists module '{module_id}' it does not define")
        publication = record.get("publication", {})
        runtime = record.get("runtime", {})
        resolved.append(
            Module(
                id=module_id,
                url=runtime.get("url") if root is not None else publication.get("versionedUrl"),
                sha256=record.get("source", {}).get("sha256", ""),
                graph_iri=runtime.get("graphIri"),
                is_shapes=module_id in entry.get("shapeModules", []),
            )
        )

    # Reserve the universal term namespaces of the entire release, not just
    # the selected profile. Framework-scoped vocabularies are not modules
    # in the release manifest (ADR 0061).
    term_namespaces = {
        record["namespaceIri"] for record in document.get("namespaceDocuments", [])
        if record.get("namespaceIri")
    }
    term_namespaces.update(
        record["ontologyIri"].rstrip("#") + "#" for record in modules.values()
        if record.get("ontologyIri", "").startswith(STABLE_IRI)
    )

    return Closure(
        profile=profile,
        version=suite.get("version", "unknown"),
        status=suite.get("status", "unknown"),
        modules=resolved,
        source=source,
        local_root=root,
        term_namespaces=tuple(sorted(term_namespaces)),
    )
