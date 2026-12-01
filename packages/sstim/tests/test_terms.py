"""Tests for sstim.search and sstim.explain, offline.

They read packages/fixtures/api/v1, a miniature Concept Reference API with two
releases shaped like the published one, written by
packages/fixtures/make_api_fixture.py. Three files beside it are shared with
the JavaScript client, and the first with the MCP server too: terms-search.json
holds the expected rankings, which is what proves the three rank alike, and
cli-search.json and cli-explain.json hold exactly what `sstim search --json`
and `sstim explain --json` print, which both command lines must match byte for
byte. Regenerate them only from this client, and only when the output is meant
to change:

    python packages/sstim/tests/test_terms.py --regenerate
"""

from __future__ import annotations

import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "packages" / "sstim" / "src"))

import sstim  # noqa: E402

from sstim import _terms  # noqa: E402
from sstim.cli import main  # noqa: E402

FIXTURES = ROOT / "packages" / "fixtures"
API = (FIXTURES / "api" / "v1").as_uri() + "/"
EXPECTED = FIXTURES / "terms-search.json"
# What the command line prints, and the arguments that print it.
CLI = {
    FIXTURES / "cli-search.json": ["search", "40", "hz", "--limit", "3", "--json"],
    FIXTURES / "cli-explain.json": ["explain", "gamma-40", "--json"],
}

# Each case names one behaviour of the ranking: exact over prefix over a name
# containing the query over a definition containing it, then the tie-break.
CASES = [
    {"query": "gamma"},
    {"query": "gamma", "includeDeprecated": True},
    {"query": "40 hz"},
    {"query": "alpha"},
    {"query": "silence"},
    {"query": "signal", "kind": "class"},
    {"query": "frequency"},
    {"query": "twin"},
]


def run(case: dict) -> list[str]:
    matches = sstim.search(case["query"], kind=case.get("kind"), limit=20,
                           include_deprecated=case.get("includeDeprecated", False), api=API)
    return [m.curie for m in matches]


def fixture_fetch(url: str) -> bytes:
    """The published API's addresses, served from the fixture: what the command
    line reads, since it takes no API base of its own."""
    if not url.startswith(_terms.API):
        raise AssertionError(f"unexpected fetch of {url}")
    return (FIXTURES / "api" / "v1" / url[len(_terms.API):]).read_bytes()


def run_cli(args: list[str]) -> tuple[int, str]:
    out = io.StringIO()
    with mock.patch.object(_terms, "_fetch", fixture_fetch), contextlib.redirect_stdout(out):
        code = main(args)
    return code, out.getvalue()


class IsolatedCache(unittest.TestCase):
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


class SearchTest(IsolatedCache):
    def test_rankings_match_the_file_shared_with_javascript_and_the_mcp_server(self):
        expected = json.loads(EXPECTED.read_text(encoding="utf-8"))
        self.assertEqual(expected["release"], "9.9.9")
        self.assertEqual([c["query"] for c in expected["cases"]], [c["query"] for c in CASES])
        for case in expected["cases"]:
            with self.subTest(case=case):
                self.assertEqual(run(case), case["expected"])

    def test_an_exact_label_outranks_a_label_that_starts_with_the_query(self):
        self.assertEqual(run({"query": "gamma"})[:2], ["sstim-v:gamma", "sstim-v:gamma40"])

    def test_ties_break_on_the_lowercased_label_then_the_iri(self):
        # "Alpha 10 Hz" and "alpha rhythm" both start with the query; case is
        # ignored first, so the digit sorts before the r.
        self.assertEqual(run({"query": "alpha"}), ["sstim-v:alpha", "sstim-v:alpha10", "sstim-v:alphaRhythm"])
        self.assertEqual(run({"query": "twin"}), ["sstim-v:twinA", "sstim-v:twinB"])

    def test_deprecated_terms_only_when_asked(self):
        self.assertNotIn("sstim:oldGammaTerm", run({"query": "gamma"}))
        self.assertIn("sstim:oldGammaTerm", run({"query": "gamma", "includeDeprecated": True}))

    def test_a_result_carries_what_you_need_to_use_it(self):
        match = sstim.search("signal rendering", api=API)[0]
        self.assertEqual(match.iri, "https://w3id.org/sstim#SignalRendering")
        self.assertEqual((match.kind, match.module, match.release), ("class", "stimulus", "9.9.9"))
        self.assertIn("Signal Rendering", str(match))

    def test_an_older_release_is_searched_when_pinned(self):
        self.assertIn("sstim-v:techGamma40Auditory", run({"query": "40 hz"}))
        older = [m.curie for m in sstim.search("40 hz", release="9.9.8", api=API)]
        self.assertNotIn("sstim-v:techGamma40Auditory", older)

    def test_bad_arguments_fail_before_any_read(self):
        for kwargs, pattern in (
            ({"query": "a"}, "2 to 160"),
            ({"query": "ok", "kind": "thing"}, "kind"),
            ({"query": "ok", "limit": 0}, "limit"),
            ({"query": "ok", "release": "latest"}, "X.Y.Z"),
        ):
            with self.subTest(kwargs=kwargs), self.assertRaisesRegex(sstim.SstimError, pattern):
                sstim.search(api=API, **kwargs)


class ExplainTest(IsolatedCache):
    def test_an_iri_a_curie_a_label_and_a_notation_name_the_same_term(self):
        for name in ("https://w3id.org/sstim/vocab#gamma40", "sstim-v:gamma40",
                     "gamma 40 hz", "gamma-40"):
            with self.subTest(name=name):
                self.assertEqual(sstim.explain(name, api=API).curie, "sstim-v:gamma40")

    def test_an_alternative_label_finds_its_term(self):
        self.assertEqual(sstim.explain("silence", api=API).curie, "sstim-v:quietInterval")

    def test_a_notation_unlike_the_local_name_is_still_found(self):
        self.assertEqual(sstim.explain("playback-start", api=API).curie, "sstim-v:eventPlaybackStart")

    def test_the_term_carries_every_language_its_notes_and_relationships(self):
        term = sstim.explain("gamma-40", api=API)
        self.assertEqual(term.labels["pt"], "Gama 40 Hz")
        self.assertEqual(term.notations, ("gamma-40",))
        self.assertEqual(term.scope_notes["en"], "The specific 40 Hz target.")
        self.assertIn(("broader", "https://w3id.org/sstim/vocab#gamma"), term.relationships)
        text = str(term)
        self.assertIn("broader: sstim-v:gamma", text)
        self.assertIn("pt: Gama 40 Hz", text)

    def test_a_definition_is_read_from_the_release_asked_for(self):
        self.assertEqual(sstim.explain("gamma-40", release="9.9.8", api=API).definition, "A 40 Hz target.")

    def test_no_match_and_an_ambiguous_name_both_say_so(self):
        with self.assertRaisesRegex(sstim.SstimError, "no term in SSTIM 9.9.9 answers to 'nothing-like-this'"):
            sstim.explain("nothing-like-this", api=API)
        # An ambiguous name lists the terms it fits, not search suggestions.
        with self.assertRaisesRegex(sstim.SstimError, "several terms in SSTIM 9.9.9 answer to 'Twin': "
                                                      "sstim-v:twinA, sstim-v:twinB\\. Use an exact"):
            sstim.explain("Twin", api=API)

    def test_the_label_a_term_is_shown_by_outranks_an_alternative_label(self):
        # "SMR" labels the band and is an alternative label of the rhythm.
        self.assertEqual(sstim.explain("SMR", api=API).curie, "sstim-v:smr")
        self.assertEqual(sstim.explain("mu rhythm", api=API).curie, "sstim-v:smrOscillation")

    def test_a_notation_is_found_through_the_catalogue_whatever_the_local_name(self):
        self.assertEqual(sstim.explain("rct", api=API).curie, "sstim-v:designRandomizedControlledTrial")
        with self.assertRaisesRegex(sstim.SstimError, "techAmplitudeModulation, sstim-v:mechanismAmplitudeModulation"):
            sstim.explain("amplitude-modulation", api=API)

    def test_a_catalogue_without_notations_falls_back_to_reading_records(self):
        # An index built before notations were listed in it: the records of
        # terms whose local name holds the notation's words are read instead,
        # so a notation unlike its local name ("rct") is then out of reach.
        with tempfile.TemporaryDirectory() as tmp:
            copy = Path(tmp) / "api" / "v1"
            shutil.copytree(FIXTURES / "api" / "v1", copy)
            catalogue = copy / "releases" / "9.9.9" / "index.json"
            data = json.loads(catalogue.read_text(encoding="utf-8"))
            for entry in data["terms"]:
                entry.pop("notations", None)
            catalogue.write_text(json.dumps(data), encoding="utf-8")
            older = copy.as_uri() + "/"
            self.assertEqual(sstim.explain("playback-start", api=older).curie, "sstim-v:eventPlaybackStart")
            self.assertEqual(sstim.explain("gamma-40", api=older).curie, "sstim-v:gamma40")
            with self.assertRaisesRegex(sstim.SstimError, "no term"):
                sstim.explain("rct", api=older)

    def test_a_name_too_long_to_search_still_says_no_term(self):
        with self.assertRaisesRegex(sstim.SstimError, "no term in SSTIM 9.9.9 answers to 'a+'\\. Use"):
            sstim.explain("a" * 200, api=API)

    def test_a_pinned_release_once_read_needs_no_network(self):
        sstim.explain("gamma-40", release="9.9.9", api=API)
        self.assertEqual(sstim.explain("gamma-40", release="9.9.9", api=API, offline=True).curie,
                         "sstim-v:gamma40")
        with self.assertRaisesRegex(sstim.SstimError, "pinned release"):
            sstim.search("gamma", api=API, offline=True)


class CommandLineTest(IsolatedCache):
    def test_json_output_is_what_the_javascript_command_line_prints(self):
        for golden, args in CLI.items():
            with self.subTest(args=args):
                code, out = run_cli(args)
                self.assertEqual(code, 0)
                self.assertEqual(out, golden.read_text(encoding="utf-8"))

    def test_the_json_is_the_library_result_as_plain_data(self):
        _, out = run_cli(["explain", "gamma-40", "--json"])
        record = json.loads(out)
        self.assertEqual(record, sstim.explain("gamma-40", api=API).as_dict())
        self.assertEqual(record["scopeNotes"], {"en": "The specific 40 Hz target."})
        self.assertEqual(record["relationships"][0], {"relation": "broader", "iri": "https://w3id.org/sstim/vocab#gamma"})

    def test_words_need_no_quotes(self):
        _, quoted = run_cli(["search", "40 hz"])
        _, unquoted = run_cli(["search", "40", "hz"])
        self.assertEqual(quoted, unquoted)
        self.assertIn("sstim-v:gamma40", unquoted)
        _, term = run_cli(["explain", "Gamma", "40", "Hz"])
        self.assertTrue(term.startswith("sstim-v:gamma40  Gamma 40 Hz"))

    def test_nothing_found_exits_1_and_an_error_exits_2(self):
        with contextlib.redirect_stderr(io.StringIO()):
            self.assertEqual(run_cli(["search", "zzzz", "--json"]), (1, "[]\n"))
            self.assertEqual(run_cli(["explain", "zzzz"])[0], 2)


class AboutTest(unittest.TestCase):
    def test_the_community_group_comes_first_and_the_sponsor_last(self):
        text = sstim.about()
        self.assertTrue(text.startswith(f"sstim {sstim.__version__}"))
        self.assertLess(text.index("Community"), text.index("BioSynCare"))
        self.assertIn("this implies no W3C endorsement of BioSynCare", text)
        self.assertIn("https://doi.org/10.5281/zenodo.21286974", text)


def regenerate() -> None:
    EXPECTED.write_text(json.dumps({
        "_comment": ("Expected search rankings over packages/fixtures/api/v1 (release 9.9.9), shared by "
                     "the Python client, the JavaScript client and the MCP server. Regenerate only from "
                     "the Python client: python packages/sstim/tests/test_terms.py --regenerate"),
        "release": "9.9.9",
        "cases": [dict(case, expected=run(case)) for case in CASES],
    }, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {EXPECTED}")
    for golden, args in CLI.items():
        code, out = run_cli(args)
        assert code == 0, args
        golden.write_text(out, encoding="utf-8")
        print(f"wrote {golden}")


if __name__ == "__main__":
    if "--regenerate" in sys.argv:
        with tempfile.TemporaryDirectory() as cache:
            os.environ["XDG_CACHE_HOME"] = cache
            regenerate()
    else:
        unittest.main(verbosity=1)
