# What changed between instructions?

Independent SSTIM example for review. Open index.html locally after extracting the folder. The comparison is self-contained and silent. Links to the paper and vocabulary records require internet access. This material contains no participant data or stimulus assets.

## Source and scope

[Nave et al. · Advances in Methods and Practices in Psychological Science · 2026](https://doi.org/10.1177/25152459261443491), Method, Stimuli, Task and Fig. 1.

A 333.3 Hz tone has an asymmetric 2.4 Hz modulation and a further 11 Hz sinusoidal modulation. Participants imagined groups of two or three beats. A later extension carried a probe. The report also analyzes 1.6 Hz as a harmonic of the ternary rate.

The shared first 33 seconds of the binary and ternary imagery trials. The 3-second extension, probe, training and control trials are outside this record.

Core records the primary periodicity on the signal and the carrier on its rendering. The second modulation and the two instructions use local fields. The two grouping rates are analysis targets derived from the instructions. Neither is asserted as an extra physical modulation or an observed EEG peak.

**Derived check** — 2.4 ÷ 2 = 1.2 Hz · 2.4 ÷ 3 = 0.8 Hz

**Review question** — Does the split between the shared 33-second sound and the two imagery instructions preserve what another site needs to distinguish the conditions?

## Reproduce the comparison

1. Read stimulus.ttl or stimulus.jsonld. They represent the same graph with 25 triples. Identifiers for this example and its local fields resolve against its public stimulus.ttl file. Give a new study its own identifiers. The local fields are defined by comments in the graph and checked separately from SSTIM.
2. Run check.rq in a SPARQL 1.1 engine with either graph as its default graph. The expected ASK result is true. This tests the selected slice of this paper only.
3. For an automated replay with Python 3 and RDFLib already available, run `python3 verify.py` in the extracted folder. This reads both graphs and tests.json. Both simulated errors below must yield false. Deleting any one of the 7 tested field values must also yield false. The files stay unchanged.

- **Use the binary rate as sound** — This would halve both derived rates. The binary instruction groups the original beats. It leaves the base periodicity at 2.4 Hz.
- **Include the probe segment** — The extra three seconds belong to the extended trial. They would put the probe segment inside the shared window.

## Separate structural validation

The original Turtle graph and the first synthetic error passed SSTIM Core 0.22.0 with sstim 0.5.1 and pySHACL 0.30.1. The source checks used RDFLib 7.4.0. The page itself compares the selected fields in its embedded copy. It does not execute SHACL or SPARQL.

With the SSTIM Python package and release 0.22.0 already cached, repeat baseline validation from this directory.

    import sstim
    from rdflib import Graph
    g = Graph().parse("stimulus.ttl", format="turtle")
    report = sstim.validate(g, profile="core", version="0.22.0", offline=True)
    print(report)
    assert report.ok

See the term list in index.html for identifiers and release-specific definitions. Structural conformance checks the vocabulary and graph constraints. The paper is the source for parameter choices. Any interpretation, including the mapping to SSTIM, is offered for review.
