"""The cookbook's Python recipes and notebook, run against this repository.

Offline: the recipes take the same options the library does, so the terms
recipe reads the fixture API and the others validate against the frozen
manifest in this checkout. A recipe that stops working fails here before an
adopter copies it.
"""

from __future__ import annotations

import contextlib
import io
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "packages" / "sstim" / "src"))
COOKBOOK = ROOT / "examples" / "cookbook"
sys.path.insert(0, str(COOKBOOK / "python"))

import describe_stimulus  # noqa: E402
import find_terms  # noqa: E402
import gamma_40_full  # noqa: E402

MANIFEST = ROOT / "static" / "ontology" / "0.21.0" / "manifest.json"
API = (ROOT / "packages" / "fixtures" / "api" / "v1").as_uri() + "/"


def quietly(call, *args, **kwargs):
    with contextlib.redirect_stdout(io.StringIO()):
        return call(*args, **kwargs)


class RecipeTest(unittest.TestCase):
    def test_find_terms(self):
        with tempfile.TemporaryDirectory() as cache:
            previous = os.environ.get("XDG_CACHE_HOME")
            os.environ["XDG_CACHE_HOME"] = cache
            try:
                term = quietly(find_terms.main, api=API)
            finally:
                if previous is None:
                    os.environ.pop("XDG_CACHE_HOME", None)
                else:
                    os.environ["XDG_CACHE_HOME"] = previous
        self.assertEqual(term.curie, "sstim-v:gamma40")

    def test_describe_stimulus_writes_a_valid_core_description(self):
        self.assertEqual(describe_stimulus.alpha_audiovisual().profile, "core")
        self.assertEqual(describe_stimulus.alpha_audiovisual(levels=True).profile, "core-plus")
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "alpha-av.ttl"
            report = quietly(describe_stimulus.main, str(target), manifest=MANIFEST)
            self.assertTrue(report.ok, str(report))
            self.assertTrue(target.exists())

    def test_gamma_40_is_valid_in_full_with_sparql_active(self):
        self.assertEqual(gamma_40_full.gamma_40().profile, "full")
        report = quietly(gamma_40_full.main, manifest=MANIFEST)
        self.assertTrue(report.ok, str(report))


class NotebookTest(unittest.TestCase):
    def test_every_code_cell_compiles_and_uses_the_public_api(self):
        notebook = json.loads((COOKBOOK / "sstim-cookbook.ipynb").read_text(encoding="utf-8"))
        self.assertEqual(notebook["nbformat"], 4)
        sources = ["".join(cell["source"]) for cell in notebook["cells"] if cell["cell_type"] == "code"]
        for source in sources:
            # Notebook magics such as %pip are not Python.
            body = "\n".join(line for line in source.splitlines() if not line.lstrip().startswith("%"))
            compile(body, "<cell>", "exec")
        text = "\n".join(sources)
        for name in ("search", "explain", "Stimulus", "about"):
            self.assertTrue(hasattr(sstim_module(), name))
            self.assertIn(f"sstim.{name}", text)
        last = "".join(notebook["cells"][-1]["source"])
        self.assertLess(last.index("Community Group"), last.index("BioSynCare"))


def sstim_module():
    import sstim

    return sstim


if __name__ == "__main__":
    unittest.main(verbosity=1)
