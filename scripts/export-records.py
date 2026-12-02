#!/usr/bin/env python3
"""export-records.py — write a JSON-LD copy beside every published record
document, so a record identifier can negotiate application/ld+json.

    python3 scripts/export-records.py [ontology_dir]
    python3 scripts/export-records.py --check

`ontology_dir` is the built /ontology/ tree, dist/ontology by default. Every
committed record resolves to a Turtle document there: presets, protocols and
experiments to their own files under instances/, evidence records and
references to the record documents scripts/gen-record-documents.mjs writes
under records/ (ADR 0065), and the framework, programme and implementation
records to their instance files. This writes `<name>.jsonld` beside every
`<name>.ttl` under instances/ and records/.

Each document is compacted with the context.jsonld this build publishes, then
names it by its persistent IRI, https://w3id.org/sstim/context.jsonld, rather
than embedding its seven hundred terms. That route serves the live context,
which grows and never redefines a term (ADR 0060's one recorded exception), so
the name and the compaction agree. Before anything is written, every document
is expanded again with that context and must be isomorphic to its Turtle. The
output is stable: blank nodes take canonical labels and unordered values are
sorted, so a build reproduces it byte for byte.

Build output only, never committed, like the record documents themselves and
the module exports (ADR 0023). export-ontology.py leaves instances out on
purpose, because they are not ontology modules; this is their exporter.

`--check` rehearses the deploy step without a site build: it assembles the
committed instances, the record documents gen-record-documents.mjs generates
and the context in a temporary directory, exports there, and discards it. A
record the deploy could not serialize then fails `make validate` instead.

Requires rdflib (provided by the Nix devShell's Python).
"""

import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

try:
    import rdflib
    from rdflib import Graph
    from rdflib.compare import isomorphic, to_canonical_graph
except ImportError:
    sys.exit(
        "export-records: rdflib is required. In the repo devShell run "
        "`nix develop`, or `pip install rdflib`."
    )

# RDFLib rewrites a literal's lexical form from its parsed value by default:
# "2026-07-13T21:00:00Z" becomes "2026-07-13T21:00:00+00:00", "20" typed
# xsd:decimal becomes "20.0". Those denote the same value but are different RDF
# terms, so the JSON-LD would not be the record's graph, and the isomorphism
# check below, which compares terms, would not notice because both sides had
# been rewritten alike. Every literal keeps the form its Turtle states.
rdflib.NORMALIZE_LITERALS = False

REPO_ROOT = Path(__file__).resolve().parent.parent
CONTEXT_IRI = "https://w3id.org/sstim/context.jsonld"
DIRECTORIES = ("instances", "records")


def item_key(item) -> tuple[str, str]:
    """Order nodes by identifier, anything else by its serialization."""
    identifier = item.get("id", item.get("@id", "")) if isinstance(item, dict) else ""
    return (identifier, json.dumps(item, sort_keys=True, ensure_ascii=False))


def stable(value, ordered: bool = False):
    """Sort what JSON-LD leaves unordered. An @list keeps its order."""
    if isinstance(value, dict):
        return {key: stable(inner, ordered=key == "@list") for key, inner in value.items()}
    if isinstance(value, list):
        items = [stable(item) for item in value]
        return items if ordered else sorted(items, key=item_key)
    return value


def jsonld_document(source: Path, context: dict) -> str:
    """The JSON-LD text for one Turtle document, verified against it."""
    graph = Graph()
    graph.parse(source, format="turtle")
    # Canonical blank-node labels, so two builds write the same bytes.
    canonical = to_canonical_graph(graph)
    document = json.loads(canonical.serialize(format="json-ld", context=context))
    if not isinstance(document, dict):
        raise ValueError(f"{source} did not compact to a single JSON-LD object")
    # RDFLib embeds the context it compacted with; the published copy names it.
    document["@context"] = CONTEXT_IRI
    document = stable(document)

    # Expand with the context that IRI serves, which is this build's copy.
    expanded = Graph()
    expanded.parse(data=json.dumps({**document, "@context": context}), format="json-ld")
    if not isomorphic(graph, expanded):
        raise ValueError(
            f"{source}: the JSON-LD is not isomorphic to the Turtle "
            f"({len(graph)} triples, {len(expanded)} after expansion)"
        )
    return json.dumps(document, indent=2, ensure_ascii=False, sort_keys=True) + "\n"


def rehearse() -> int:
    """Export into a temporary copy of what the build publishes."""
    static = REPO_ROOT / "static" / "ontology"
    with tempfile.TemporaryDirectory(prefix="export-records-") as directory:
        site = Path(directory)
        ontology = site / "ontology"
        ontology.mkdir()
        shutil.copytree(static / "instances", ontology / "instances")
        shutil.copy2(static / "context.jsonld", ontology / "context.jsonld")
        generated = subprocess.run(
            ["node", str(REPO_ROOT / "scripts" / "gen-record-documents.mjs"), str(site)],
            cwd=REPO_ROOT,
            check=False,
        )
        if generated.returncode != 0:
            print("export-records: ERROR the record documents could not be generated", file=sys.stderr)
            return 1
        return export(ontology)


def export(ontology: Path) -> int:
    context_path = ontology / "context.jsonld"
    if not context_path.is_file():
        print(
            f"export-records: ERROR {context_path} is missing; run the site build first",
            file=sys.stderr,
        )
        return 1
    raw = json.loads(context_path.read_text(encoding="utf-8"))
    context = raw.get("@context", raw)

    sources = sorted(
        path for directory in DIRECTORIES for path in (ontology / directory).rglob("*.ttl")
    )
    for directory in DIRECTORIES:
        if not any(path.is_relative_to(ontology / directory) for path in sources):
            print(
                f"export-records: ERROR no Turtle under {ontology / directory}; "
                "run the site build first",
                file=sys.stderr,
            )
            return 1

    # Every document is verified before any is written, so a failure leaves
    # no partial set behind.
    documents = []
    for source in sources:
        try:
            documents.append((source.with_suffix(".jsonld"), jsonld_document(source, context)))
        except Exception as error:  # noqa: BLE001 - report which file, then stop
            print(f"export-records: ERROR {error}", file=sys.stderr)
            return 1
    for destination, text in documents:
        destination.write_text(text, encoding="utf-8")

    by_directory = ", ".join(
        f"{sum(path.is_relative_to(ontology / directory) for path in sources)} under {directory}/"
        for directory in DIRECTORIES
    )
    print(
        f"export-records: {len(documents)} JSON-LD documents ({by_directory}), each "
        f"isomorphic to its Turtle and referring to {CONTEXT_IRI}"
    )
    return 0


def main() -> int:
    if sys.argv[1:] == ["--check"]:
        return rehearse()
    return export(Path(sys.argv[1]) if len(sys.argv) > 1 else REPO_ROOT / "dist" / "ontology")


if __name__ == "__main__":
    raise SystemExit(main())
