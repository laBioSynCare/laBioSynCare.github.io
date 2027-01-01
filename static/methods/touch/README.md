# Which 110 Hz stimulus?

Independent SSTIM example for review. Open index.html locally after extracting the folder. The comparison is self-contained and silent. Links to the paper and vocabulary records require internet access. This material contains no participant data or stimulus assets.

## Source and scope

[Bloem, Li et al. · Journal of Neuroscience · 2026](https://doi.org/10.1523/JNEUROSCI.0782-26.2026), Methods, fMRI finger localizer and main experiment.

The localizer moves from thumb to little finger, five seconds per finger. One run has ten sweeps with a five-second blank at each end. The main task instead gates the same carrier with a rectangular envelope across all five fingertips at once.

One finger epoch in the fMRI localizer. The five-second duration belongs to the epoch. The 260-second duration belongs to one run.

The 1 Hz signal describes the envelope. The rendering records the 110 Hz carrier. SSTIM identifies the hands, and a local field gives the finger order. The table expands one planned run from time zero. Actual device or scanner timestamps would need a separate record.

The authors’ [localizer analysis](https://github.com/ilonabloem/tactileTemporalNormalization/blob/e4a01d4202450327ee72ed23946fae8013e3d8ee/Code/Analysis/Localizer/s1_phaseEncodedAnalysis.m#L15-L25) uses the same finger order, 5-second epochs, ten repetitions and run calculation. The first planned onset is 5 s, the last is 250 s and the active sequence ends at 255 s. The TSV omits blank rows and uses seconds since the start of one run, before any analysis shift.

**Derived check** — 5 s × 5 fingers × 10 sweeps + 2 × 5 s = 260 s

**Review question** — Does a five-second fingertip record plus the 50-row schedule capture what another lab needs to reproduce the localizer timing?

## Reproduce the comparison

1. Read stimulus.ttl or stimulus.jsonld. They represent the same graph with 34 triples. Identifiers for this example and its local fields resolve against its public stimulus.ttl file. Give a new study its own identifiers. The local fields are defined by comments in the graph and checked separately from SSTIM.
2. Run check.rq in a SPARQL 1.1 engine with either graph as its default graph. The expected ASK result is true. This tests the selected slice of this paper only.
3. For an automated replay with Python 3 and RDFLib already available, run `python3 verify.py` in the extracted folder. This reads both graphs and tests.json. Both simulated errors below must yield false. Deleting any one of the 8 tested field values must also yield false. The files stay unchanged.

- **Swap the rates** — The swap preserves two positive numbers. It turns five envelope cycles into 550 and assigns 1 Hz to the carrier.
- **Drop both blanks** — The active part lasts 250 seconds. Removing the two blanks shortens the run and moves the first onset to zero.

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
