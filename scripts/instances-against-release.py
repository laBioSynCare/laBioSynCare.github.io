#!/usr/bin/env python3
"""Validate the committed records against the newest released shapes.

`make shacl-instances` checks `static/ontology/instances/**` against the
development sources. A reader who validates the same record gets the release that
`https://w3id.org/sstim` serves, and the two can disagree: on 2026-12-19 a record
passed here while the released shapes rejected it, because a rule had been
relaxed on the development line only.

Two things are compared with the newest frozen release:

  shapes  every record conforms to that release's Full shapes
  terms   every SSTIM term a record uses exists in that release

A record that depends on a change not yet released is listed in EXCEPTIONS with
the words of the CHANGELOG entry that explains it. An exception fails once it is
no longer needed, so the list empties itself when the next release is cut.

Usage:
  python3 scripts/instances-against-release.py [--release X.Y.Z]
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

from pyshacl import validate
from rdflib import RDF, Graph, Namespace, URIRef

ROOT = Path(__file__).resolve().parents[1]
ONTOLOGY = ROOT / "static" / "ontology"
FRAMEWORK = ONTOLOGY / "frameworks" / "bsc"
SH = Namespace("http://www.w3.org/ns/shacl#")
TERM = re.compile(r"^https://w3id\.org/sstim(?:/vocab|/exposure|/ecosystem)?#.+")

# {"node" or "term": the IRI, "changelog": words under CHANGELOG's Unreleased heading}
EXCEPTIONS: list[dict[str, str]] = []


def newest_release() -> str:
    versions = [p.name for p in ONTOLOGY.iterdir() if re.fullmatch(r"\d+\.\d+\.\d+", p.name)]
    return max(versions, key=lambda v: tuple(map(int, v.split("."))))


def load(paths) -> Graph:
    graph = Graph()
    for path in paths:
        graph.parse(path, format="turtle")
    return graph


def closure(release: str) -> tuple[list[Path], list[Path]]:
    """The Full profile's semantic modules and shapes, as the frozen release lists them."""
    frozen = ONTOLOGY / release
    manifest = json.loads((frozen / "manifest.json").read_text(encoding="utf-8"))
    files = {m["id"]: frozen / Path(m["source"]["path"]).name for m in manifest["modules"]}
    full = next(p for p in manifest["profiles"] if p["id"] == "full")
    return [files[i] for i in full["modules"]], [files[i] for i in full["shapeModules"]]


def unreleased_changelog() -> str:
    text = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    section = re.search(r"^## \[Unreleased\]\n(.*?)(?=^## \[)", text, re.S | re.M)
    return " ".join(section.group(1).split()) if section else ""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--release", default=None, help="default: the newest frozen release")
    args = parser.parse_args()
    release = args.release or newest_release()

    modules, shapes = closure(release)
    vocabulary = load([*modules, FRAMEWORK / "bsc-vocab.ttl"])
    records = load(sorted((ONTOLOGY / "instances").rglob("*.ttl")))

    known = set(vocabulary.subjects())
    used = {t for triple in records for t in triple if isinstance(t, URIRef) and TERM.match(str(t))}
    problems = {str(t): f"{t} is not in {release}" for t in sorted(used - known)}

    conforms, report, _ = validate(
        vocabulary + records, shacl_graph=load([*shapes, FRAMEWORK / "bsc-shapes.ttl"]),
    )
    if not conforms:
        for result in report.subjects(RDF.type, SH.ValidationResult):
            if report.value(result, SH.resultSeverity) != SH.Violation:
                continue
            node = str(report.value(result, SH.focusNode))
            message = str(report.value(result, SH.resultMessage))
            problems[node] = f"{node}: {message}"

    failures = []
    changelog = unreleased_changelog()
    for exception in EXCEPTIONS:
        key = exception.get("node") or exception["term"]
        if problems.pop(key, None) is None:
            failures.append(f"exception no longer needed: {key}")
        elif exception["changelog"] not in changelog:
            failures.append(f"exception for {key} cites words that CHANGELOG's Unreleased section does not have")
    failures += problems.values()

    if failures:
        print(f"instances-against-release: FAIL against {release} ({len(failures)})", file=sys.stderr)
        for failure in failures:
            print(f"  - {failure}", file=sys.stderr)
        return 1
    print(f"instances-against-release: every committed record conforms to {release}'s shapes "
          f"and uses only its terms ({len(used)} terms, {len(EXCEPTIONS)} exceptions)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
