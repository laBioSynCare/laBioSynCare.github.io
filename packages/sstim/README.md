# sstim

Find [SSTIM](https://w3id.org/sstim) terms, and describe, validate and record
sensory stimulation against a published SSTIM profile.

[![Open the cookbook in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/w3c-cg/sstim/blob/main/examples/cookbook/sstim-cookbook.ipynb)

SSTIM is an open standard for describing what a stimulus actually is: signals,
channels, renderings, techniques, protocols, sessions, exposure and evidence.
This package is a client for it. The ontology, its SHACL shapes and its profiles
are published independently, and this code only reads them.

```bash
pip install sstim
sstim validate my-stimulus.ttl --profile core
```

```
my-stimulus.ttl
  profile core at https://w3id.org/sstim/0.21.0
  ok     SHACL conformance
  ok     every SSTIM term is defined in the core closure
  ok     nothing minted under https://w3id.org/sstim
```

## Three checks, not one

SHACL conformance on its own does not tell you your file is right, for a reason
that catches everyone once: **SHACL is silent about a term it has never heard
of.** Misspell a property, or reach for one from a module your profile does not
contain, and the shapes have nothing to say. Your file validates. A consumer
loading that profile then meets a predicate it cannot interpret, and your
mistake surfaces in their pipeline instead of yours.

So this runs three checks:

1. **Conformance** against the shapes of the profile you named, not against the
   largest one available.
2. **Containment**: every SSTIM term you used is defined inside that profile's
   closure.
3. **Namespace discipline**: you have not minted anything under
   `https://w3id.org/sstim`. Reuse their terms; mint your records in your own
   namespace. It is the first rule an adopter can break and the most expensive
   to undo.

## Explicit context and additional shapes

These `validate` options were added after 0.3.0; that release does not have
them.

For a frozen release, `--context PATH` supplies local Turtle dependencies
without merging an existing record over the file under test. Repeat it as
needed. `--context SHA256:PATH` verifies an independently recorded expected
digest. `--shapes PATH` runs supplemental SHACL separately from the released
profile; a successful extra check cannot override a failed normative one.
Use `--json` to retain the release, module and input hashes and both results.

For an implementation identity candidate, select Full and explicitly nominate
its IRI with `--implementation-iri IRI`. This applies the bundled supplemental
identity shape even if the type is missing. It is not a new profile or
publication authority. See the [implementation candidate guide](https://github.com/w3c-cg/sstim/blob/main/docs/ecosystem/IMPLEMENTATION_CANDIDATE_CHECK.md).

## Profiles

Take the smallest one that carries what you actually assert. Moving up later is
additive, so starting small costs nothing.

| Profile | What it adds |
|---|---|
| `kernel` | Two process anchors. A discovery entry point, with no shapes |
| `core` | Engine-independent stimulus description: signals and their frequency, channels, renderings |
| `core-plus` | Reusable descriptors and calibrated quantities: levels, stated magnitudes, named bands |
| `full` | Techniques, protocols, configurations, sessions, evidence, exposure, vocabulary |

```bash
sstim profiles                      # what a release offers
sstim modules --profile full        # what that profile pulls in, and from where
```

## Versions are resolved, not guessed

With no `--version`, the newest **frozen release** is resolved by reading
`owl:versionIRI` from the stable IRI, and the report names the release it used.
Unversioned routes such as `https://w3id.org/sstim/manifest` serve that same
release, but they move when the next one is cut, so code that fetches one has
pinned nothing. Pin a version when a result has to be reproducible:

```bash
sstim validate my.ttl --profile core --version 0.21.0   # pin explicitly
```

Every module listed in a manifest carries a sha256, and the bytes served are
checked against it before anything is parsed. A truncated download or a
substituted file stops the run rather than quietly validating your data against
a graph that is not SSTIM. Verified modules are cached by checksum, and a
frozen release's manifest by version, since neither can change. So a run
pinned to a version works with no network once it has run online, and a cache
entry can never be stale. An unpinned run still asks the network which release
is newest.

```bash
sstim validate my.ttl --version 0.21.0 --offline   # from the cache; fail rather than fetch
sstim cache                         # where the cache lives
```

## As a library

```python
import sstim

report = sstim.validate("my-stimulus.ttl", profile="core")
if not report:
    print(report)

# Resolve once, validate many
closure = sstim.resolve_profile("full", version="0.21.0")
closure.version_iri          # 'https://w3id.org/sstim/0.21.0'
[m.id for m in closure.semantic_modules]
reports = [sstim.validate(p, closure=closure) for p in paths]
```

`manifest=` resolves from a local checkout or a frozen release directory
instead, which needs no network at all.

## Finding a term

```bash
sstim search 40 Hz              # best match first; no quotes needed
sstim explain gamma-40          # one term in full, in every language it is labelled in
sstim explain gamma-40 --json   # the same, for a script
```

```
SSTIM 0.21.0
  sstim-v:techGamma40Auditory  40 Hz Auditory Gamma Stimulation  (concept)
  sstim-v:gamma40  Gamma 40 Hz  (concept)
  sstim-v:mechGamma40  Gamma-40 Neuroimmune Modulation  (concept)
```

Search reads the Concept Reference API every release publishes, and ranks a term
whose name or label matches your words above one whose definition only mentions
them. The JavaScript client and the MCP server rank the same way, so a query has
one answer in all three. `explain` takes an IRI, a CURIE, a label, a notation or
an alternative label, tried in that order, so `SMR` is the band it labels and
not the rhythm that lists it as an alternative; a name that fits several terms
is refused with their CURIEs. `--json` prints the same fields, byte for byte, as
the JavaScript client's command. A release's catalogue never changes once
published, so it is cached like profile files.

```python
for match in sstim.search("40 Hz", limit=5):
    print(match.curie, match.iri)

term = sstim.explain("gamma-40")
term.labels["pt"], term.notations, term.relationships
term.as_dict()      # plain data, keyed as in JavaScript
```

## Describing a stimulus

`sstim.Stimulus` writes what a stimulus is, with no clock and no run: what a
methods section, an app's catalogue or a dataset's sidecar needs. It tells you
the smallest profile the description needs, and validates against that one.

```python
stimulus = sstim.Stimulus(
    "https://example.org/stimuli/alpha-av/",      # your namespace
    label="Ten minutes of 10 Hz stimulation through sound and light",
)
alpha = stimulus.signal(hz=10)
stimulus.channel("Audio channel, headphones", signal=alpha, seconds=600, carrier_hz=200)
stimulus.channel("Visual channel, screen", signal=alpha, seconds=600)
stimulus.profile                  # 'core'
stimulus.write("alpha-av.ttl")    # validates first; writes nothing if it fails
```

A channel's `spl_db` or `luminance` moves the description to Core Plus. A
signal's `shape`, and a channel's `modality`, `medium`, `placement`,
`parameter` and `mechanism`, move it to Full, which states them on every
channel. Like the session builder, it refuses at the call anything the model
would reject, with the reason, and the JavaScript client emits the same triples.

## Writing a session

`sstim.Session` records one stimulation block from any tool that has a clock:
PsychoPy, an LSL recording, your own script. It computes offsets from your
clock's readings, sums delivered time from the playback events, and refuses at
the call anything the Full profile would reject, with the reason.

```python
session = sstim.Session(
    "https://example.org/lab/run-001/",        # your namespace, one per record
    label="10 Hz flicker block", duration=60, master_volume=0.0,
    timing="monotonic-substitute", clock=core.getTime(),
)
flicker = session.signal(hz=10.0, shape="square")
session.channel("2 degree disc, screen", modality="visual", medium="visual-light",
                placement="eyes", signal=flicker, parameter="luminance",
                mechanism="direct-presentation")
session.event("playback-start", at=core.getTime())
session.close(at=core.getTime(), completed=True)
session.write("run-001.ttl")    # validates against Full first; writes nothing if it fails
```

Controlled values are the notations SSTIM publishes (`"playback-start"`,
`"amplitude-modulation"`, `"visual-light"`), and the builder records nothing
about the participant. The JavaScript client has the same builder and emits the
same triples. Three worked examples, for PsychoPy, jsPsych and Lab Streaming
Layer, are in
[examples/tools](https://github.com/w3c-cg/sstim/tree/main/examples/tools).

## What this does not do

It does not tell you a stimulation is safe, effective, or ethically approved.
Conformance means a file is well formed against the model. Those are different
reviews, and SSTIM does not perform them.

## More

- [Adopting SSTIM](https://github.com/w3c-cg/sstim/blob/main/docs/ADOPTING_SSTIM.md),
  the half-hour on-ramp
- [Starter examples](https://github.com/w3c-cg/sstim/tree/main/examples), and the
  [cookbook](https://github.com/w3c-cg/sstim/tree/main/examples/cookbook): recipes in
  Python and JavaScript, and a notebook that runs in Colab
- [The ontology](https://w3id.org/sstim) and its
  [term index](https://github.com/w3c-cg/sstim/blob/main/docs/ontology/TERM_INDEX.md)
- `sstim about`: who is behind SSTIM, and how to cite it

SSTIM is developed through the
[W3C Sensory Stimulation Vocabulary Community Group](https://www.w3.org/community/sstim/);
Community Group work is not a W3C Recommendation. Development of SSTIM and SSTIM Workbench
is supported by [BioSynCare](https://biosyncare.com); this implies no W3C endorsement of
BioSynCare.

Apache-2.0. SSTIM itself is CC BY 4.0.


### Distribution boundary

The Python wheel and source distribution contain the client and its bundled supplemental identity shape. Repository integration tests depend on the frozen ontology tree and are run with `make sstim-package` from a checkout. They are excluded from the PyPI source distribution, including the separately licensed public framework-context fixtures.
