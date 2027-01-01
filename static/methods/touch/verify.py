"""Run with Python 3 and RDFLib. Reads only the included local examples."""
import csv
import json
from pathlib import Path
from rdflib import Graph, Literal, URIRef
from rdflib.compare import isomorphic

HERE = Path(__file__).resolve().parent


def require(condition, message):
    if not condition:
        raise ValueError(message)


def main():
    tests = json.loads((HERE / "tests.json").read_text(encoding="utf-8"))
    query = (HERE / "check.rq").read_text(encoding="utf-8")
    graph = Graph().parse(HERE / "stimulus.ttl", format="turtle")
    other = Graph().parse(HERE / "stimulus.jsonld", format="json-ld")
    require(isomorphic(graph, other), "RDF graphs differ")
    require(bool(graph.query(query)) and bool(other.query(query)), "Source check failed")
    print("PASS  Equivalent graphs and true ASK in both formats")
    for title, edits, _ in tests["controls"]:
        changed = graph + Graph()
        for key, value in edits.items():
            for node, prop in tests["props"][key]:
                s, p = URIRef(node), URIRef(prop)
                old = graph.value(s, p, any=False)
                changed.set((s, p, Literal(str(value), datatype=old.datatype)))
        require(not bool(changed.query(query)), "Missed error in " + title)
        print("PASS  Rejected simulated error — " + title)

    count = 0
    for paths in tests["props"].values():
        for node, prop in paths:
            incomplete = graph + Graph()
            incomplete.remove((URIRef(node), URIRef(prop), None))
            require(not bool(incomplete.query(query)), "Missed omission of " + prop)
            count += 1
    print("PASS  Rejected", count, "single-field omissions")
    if tests["slug"] == "touch":
        with (HERE / "planned-epochs.tsv").open(encoding="utf-8", newline="") as src:
            actual = list(csv.DictReader(src, delimiter="\t"))
        expected = []
        for sweep in range(10):
            for i, finger in enumerate(["thumb", "index", "middle", "ring", "little"]):
                expected.append(dict(onset_s=str(5 + 25*sweep + 5*i), duration_s="5",
                                     sweep=str(sweep + 1), finger=finger))
        require(actual == expected, "Epoch table differs from the planned sweep")
        print("PASS  All 50 planned fingertip epochs including the first and last onsets")


if __name__ == "__main__":
    main()
