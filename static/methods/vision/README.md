# Which images recur at 1.2 Hz?

Independent SSTIM example for review. Open index.html locally after extracting the folder. The comparison is self-contained and silent. Links to the paper and vocabulary records require internet access. This material contains no participant data or stimulus assets.

## Source and scope

[Yildirim-Keles, Stacchi & Caldara · eNeuro · 2025](https://doi.org/10.1523/ENEURO.0317-24.2024), Methods, Stimuli and apparatus, FPVS procedure and Fig. 1A.

The display refreshes at 120 Hz. Sinusoidal contrast cycles present four objects followed by one face. A 64-second sequence has two seconds of fade at each end. The authors report 409 images per 68-second trial.

The timing of the fast periodic visual stimulation trial only. Image identities, randomization, EEG measurements and the separate ERP paradigms are outside this record.

The 6 Hz signal describes contrast cycles. Amplitude represents contrast depth here. The category rule and reported count are local fields. Multiplying 68 by 6 gives 408 cycle intervals. Counting both endpoints could give 409 positions. The draft keeps the reported count and leaves the boundary convention open.

**Derived check** — 6 ÷ 5 = 1.2 Hz · 120 ÷ 6 = 20 refreshes per image cycle

**Review question** — How did the presentation sequence count 409 images across 408 cycle intervals?

## Reproduce the comparison

1. Read stimulus.ttl or stimulus.jsonld. They represent the same graph with 34 triples. Identifiers for this example and its local fields resolve against its public stimulus.ttl file. Give a new study its own identifiers. The local fields are defined by comments in the graph and checked separately from SSTIM.
2. Run check.rq in a SPARQL 1.1 engine with either graph as its default graph. The expected ASK result is true. This tests the selected slice of this paper only.
3. For an automated replay with Python 3 and RDFLib already available, run `python3 verify.py` in the extracted folder. This reads both graphs and tests.json. Both simulated errors below must yield false. Deleting any one of the 8 tested field values must also yield false. The files stay unchanged.

- **Use 1.2 Hz as the base** — Applying the same five-image rule again would yield 0.24 Hz for faces. The base must describe all images.
- **Replace 409 with 408** — The calculated number of intervals cannot replace the source count without knowing which endpoints the authors counted.

## Separate structural validation

The original Turtle graph and the first synthetic error passed SSTIM Full 0.22.0 with sstim 0.5.1 and pySHACL 0.30.1. The source checks used RDFLib 7.4.0. The page itself compares the selected fields in its embedded copy. It does not execute SHACL or SPARQL.

With the SSTIM Python package and release 0.22.0 already cached, repeat baseline validation from this directory.

    import sstim
    from rdflib import Graph
    g = Graph().parse("stimulus.ttl", format="turtle")
    report = sstim.validate(g, profile="full", version="0.22.0", offline=True)
    print(report)
    assert report.ok

See the term list in index.html for identifiers and release-specific definitions. Structural conformance checks the vocabulary and graph constraints. The paper is the source for parameter choices. Any interpretation, including the mapping to SSTIM, is offered for review.
