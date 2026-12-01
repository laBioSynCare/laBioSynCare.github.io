"""Write packages/fixtures/api/v1/: a miniature Concept Reference API.

Two releases, 9.9.8 and 9.9.9, shaped exactly like what
scripts/gen-concept-reference.mjs publishes, so the Python client, @sstim/core
and the MCP server can test search, explain and release comparison offline.
The terms are invented, each to pin one behaviour; none is SSTIM's.

    python packages/fixtures/make_api_fixture.py

Rerun it after changing a term here, then run both clients' test suites: the
expected rankings in terms-search.json and the explain record in
terms-explain.json must not move unless the change is meant to move them, and
are regenerated only by packages/sstim/tests/test_terms.py --regenerate.
"""

from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path

OUT = Path(__file__).resolve().parent / "api" / "v1"
V = "https://w3id.org/sstim/vocab#"
S = "https://w3id.org/sstim#"


def term(iri, curie, kind, module, label, definition=None, *, deprecated=False, alt=(),
         notations=(), labels=None, scope=None, relationships=()):
    return {
        "iri": iri, "curie": curie, "kind": kind, "module": module, "label": label,
        "definition": definition, "deprecated": deprecated,
        "alternativeLabels": [{"value": a, "language": "en"} for a in alt],
        "notations": list(notations), "labels": labels or {"en": label}, "scope": scope,
        "relationships": list(relationships),
    }


# Definitions avoid the words the ranking cases in terms-search.json search
# for, so a term added here for explain does not move a ranking.
COMMON = [
    term(V + "gamma40", "sstim-v:gamma40", "concept", "vocab", "Gamma 40 Hz",
         "A single-frequency target, 40 Hz exactly: a single frequency inside gamma.",
         notations=["gamma-40"],
         labels={"en": "Gamma 40 Hz", "it": "Gamma 40 Hz", "pt": "Gama 40 Hz", "es": "Gamma 40 Hz"},
         scope="The specific 40 Hz target.",
         relationships=[("broader", V + "gamma"), ("inScheme", V + "FrequencyBandScheme")]),
    term(V + "gamma", "sstim-v:gamma", "concept", "vocab", "Gamma",
         "Rhythms from about 30 to 100 Hz.", notations=["gamma"]),
    term(V + "techGamma40Auditory", "sstim-v:techGamma40Auditory", "concept", "vocab",
         "40 Hz Auditory Gamma Stimulation", "Auditory stimulation at 40 Hz."),
    term(S + "SignalRendering", "sstim:SignalRendering", "class", "stimulus", "Signal Rendering",
         "How one signal is made to reach the subject."),
    term(S + "hzMin", "sstim:hzMin", "property", "stimulus", "hz min",
         "Lowest frequency of the extent, in Hz."),
    # A notation whose words the local name holds in order.
    term(V + "eventPlaybackStart", "sstim-v:eventPlaybackStart", "concept", "vocab",
         "Playback start", "The moment stimulus playback began.", notations=["playback-start"]),
    term(V + "quietInterval", "sstim-v:quietInterval", "concept", "vocab", "Quiet interval",
         "A stretch with no stimulus.", alt=["silence"]),
    term(V + "alpha", "sstim-v:alpha", "concept", "vocab", "Alpha", "Rhythms from 8 to 12 Hz.",
         notations=["alpha"]),
    term(V + "alpha10", "sstim-v:alpha10", "concept", "vocab", "Alpha 10 Hz",
         "A single-frequency target inside alpha.", notations=["alpha-10"]),
    term(V + "alphaRhythm", "sstim-v:alphaRhythm", "concept", "vocab", "alpha rhythm",
         "The rhythm delimited by the alpha band."),
    term(S + "oldGammaTerm", "sstim:oldGammaTerm", "class", "stimulus", "Old gamma term",
         "Superseded by sstim-v:gamma.", deprecated=True),
    term(V + "twinA", "sstim-v:twinA", "concept", "vocab", "Twin", "One of two terms sharing a label."),
    term(V + "twinB", "sstim-v:twinB", "concept", "vocab", "Twin", "The other term sharing that label."),
    # "SMR" is one term's label and another's alternative label: the label wins.
    term(V + "smr", "sstim-v:smr", "concept", "vocab", "SMR",
         "Rhythms from 12 to 15 Hz over the sensorimotor cortex.", notations=["smr"]),
    term(V + "smrOscillation", "sstim-v:smrOscillation", "concept", "vocab", "Sensorimotor rhythm",
         "The rhythm the SMR band delimits.", alt=["mu rhythm", "SMR"]),
    # One notation, two schemes: a technique and a rendering mechanism.
    term(V + "techAmplitudeModulation", "sstim-v:techAmplitudeModulation", "concept", "vocab",
         "Amplitude Modulation", "A technique that varies a carrier's amplitude at the rate.",
         notations=["amplitude-modulation"]),
    term(V + "mechanismAmplitudeModulation", "sstim-v:mechanismAmplitudeModulation", "concept",
         "vocab", "Amplitude modulation", "A rendering mechanism that varies a carrier's amplitude.",
         notations=["amplitude-modulation"]),
    # A notation no local name reveals, found only through the catalogue.
    term(V + "designRandomizedControlledTrial", "sstim-v:designRandomizedControlledTrial",
         "concept", "vocab", "Randomized controlled trial",
         "A study design that assigns participants at random.", notations=["rct"]),
]

# 9.9.9 changes one definition, adds one term and drops another, so comparing
# the two releases has something of each kind to report.
DROPPED = term(V + "draftConcept", "sstim-v:draftConcept", "concept", "vocab", "Draft concept",
               "Present in the earlier release and gone from the later one.")
RELEASES = {
    "9.9.8": [dict(t, definition="A 40 Hz target.") if t["curie"] == "sstim-v:gamma40" else t
              for t in COMMON if t["curie"] != "sstim-v:techGamma40Auditory"] + [DROPPED],
    "9.9.9": COMMON,
}


def path_for(iri: str) -> str:
    return "terms/" + hashlib.sha256(iri.encode("utf-8")).hexdigest() + ".json"


def dump(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    shutil.rmtree(OUT, ignore_errors=True)
    dump(OUT / "index.json", {
        "model": "sstim-concept-reference-discovery-v1",
        "latestRelease": "9.9.9",
        "catalog": "releases/9.9.9/index.json",
        "releases": [{"version": v, "count": len(ts), "path": f"releases/{v}/index.json"}
                     for v, ts in sorted(RELEASES.items())],
        "schema": "https://github.com/w3c-cg/sstim/blob/main/docs/technical/CONCEPT_REFERENCE_API.md",
        "limitations": ["A test fixture shaped like the published API; not SSTIM."],
    })
    for version, terms in RELEASES.items():
        entries = []
        for t in terms:
            notations = [{"value": n} for n in t["notations"]]
            entry = {k: t[k] for k in ("iri", "curie", "kind", "label", "module", "deprecated")}
            if t["alternativeLabels"]:
                entry["alternativeLabels"] = t["alternativeLabels"]
            if notations:
                entry["notations"] = notations
            if t["definition"]:
                entry["definition"] = t["definition"]
            entry["path"] = path_for(t["iri"])
            entries.append(entry)
            dump(OUT / "releases" / version / entry["path"], {
                "iri": t["iri"], "curie": t["curie"], "kind": t["kind"], "version": version,
                "deprecated": t["deprecated"], "module": t["module"],
                "sources": [{"module": t["module"], "source": f"ontology/{version}/fixture.ttl"}],
                "labels": [{"value": v, "language": k} for k, v in t["labels"].items()],
                **({"alternativeLabels": t["alternativeLabels"]} if t["alternativeLabels"] else {}),
                "definitions": [{"value": t["definition"], "language": "en"}] if t["definition"] else [],
                "scopeNotes": [{"value": t["scope"], "language": "en"}] if t["scope"] else [],
                "notations": notations,
                "label": t["label"],
                "relationships": [{"relation": r, "iri": i} for r, i in t["relationships"]],
            })
        dump(OUT / "releases" / version / "index.json", {
            "model": "sstim-concept-reference-v1", "release": version, "status": "released",
            "manifest": f"ontology/{version}/manifest.json", "ontology": "https://w3id.org/sstim",
            "count": len(entries), "terms": entries,
        })
    print(f"wrote {sum(1 for _ in OUT.rglob('*.json'))} files under {OUT}")


if __name__ == "__main__":
    main()
