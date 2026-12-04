# @sstim/core

Find [SSTIM](https://w3id.org/sstim) terms, and describe, validate and record
sensory stimulation against a published SSTIM profile.

SSTIM is an open sensory-stimulation reference. Use this JavaScript client to
look up published terms, describe stimulus metadata for methods or datasets,
check RDF in a Node pipeline, or record timed events from a browser experiment.
The published vocabulary covers signals, channels, renderings, techniques,
protocols, sessions, exposure and evidence across sensory modalities.

Use the Node CLI for CI checks, import `@sstim/core/terms` for released
definitions and mappings, or import `@sstim/core/session` to describe a stimulus
or record actual playback events from a browser experiment.

[Compare validation results in your browser](https://w3c-cg.github.io/sstim/manual/first-example/) ·
[JavaScript guide](https://w3c-cg.github.io/sstim/manual/javascript/) ·
[Runnable recipes](https://github.com/w3c-cg/sstim/tree/main/examples/cookbook) ·
[jsPsych example](https://github.com/w3c-cg/sstim/tree/main/examples/tools) ·
[Explore in Workbench](https://w3c-cg.github.io/sstim/manual/workbench/)

## Find terms about touch

Run the search first. The results show how SSTIM names tactile sensations,
devices and other concepts. Open the Python guide to try the browser lookup
and explore their links. [Try the browser lookup](https://w3c-cg.github.io/sstim/manual/python/)

```bash
npm install @sstim/core
npx sstim search tactile --limit 3 --version 0.21.0
```

## Check a stimulus description

```bash
curl -fsSL https://raw.githubusercontent.com/w3c-cg/sstim/v0.21.0/examples/01-stimulus-core.ttl -o stimulus.ttl
npx sstim validate stimulus.ttl --profile core --version 0.21.0
```

```
stimulus.ttl
  profile core at https://w3id.org/sstim/0.21.0
  ok     SHACL conformance
  ok     every SSTIM term is defined in the core closure
  ok     nothing minted under https://w3id.org/sstim
```

## What validation checks

SHACL conformance on its own does not tell you your file is right, for a reason
that catches everyone once: **SHACL is silent about a term it has never heard
of.** Misspell a property, or reach for one from a module your profile does not
contain, and the shapes have nothing to say. Your file validates. A consumer
loading that profile then meets a predicate it cannot interpret, and your
mistake surfaces in their pipeline instead of yours.

1. **Conformance** against the shapes of the profile you named, not the largest
   one available.
2. **Containment**: every SSTIM term you used is defined inside that profile's
   closure.
3. **Namespace discipline**: you have not minted anything under
   `https://w3id.org/sstim`. Reuse their terms; mint your records in your own
   namespace.

## One limitation, reported rather than hidden

`rdf-validate-shacl` has no SPARQL constraint component, so `sh:sparql`
constraints cannot be evaluated in JavaScript.

- **Kernel, Core and Core Plus** shape graphs contain none. Results are exactly
  what pySHACL would produce.
- **Full** contains many. This client removes them, counts them, and marks the
  result `PARTIAL` with the number, so a Full result is never presented as
  equivalent:

```
  PARTIAL  93 sh:sparql constraint(s) were not evaluated: this runtime has no
           SPARQL constraint component.
           For a complete Full-profile check use the Python client
           (pip install sstim) or pySHACL.
```

`report.partial` and `report.unevaluated` expose the same fact programmatically.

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
npx sstim profiles                   # what a release offers
npx sstim modules --profile full     # what that profile pulls in, and from where
```

## Versions are resolved, not guessed

With no `--version`, the newest **frozen release** is resolved by reading
`owl:versionIRI` from the stable IRI, and the report names the release it used.
Unversioned routes such as `https://w3id.org/sstim/manifest` serve that same
release, but they move when the next one is cut, so code that fetches one has
pinned nothing. Pin a version when a result has to be reproducible:

```bash
npx sstim validate my.ttl --profile core --version 0.21.0
```

Every module a manifest lists carries a sha256, and the served bytes are checked
against it before anything is parsed. A truncated download or a substituted file
stops the run rather than quietly validating your data against a graph that is
not SSTIM. In Node, verified modules are cached by checksum, and a frozen
release's manifest by version, since neither can change. So a run pinned to a
version works with no network once it has run online, and a cache entry can
never be stale. An unpinned run still asks the network which release is newest.

## As a library

```js
import { validate, resolveProfile } from '@sstim/core'

const report = await validate('my-stimulus.ttl', { profile: 'core' })
if (!report.ok) console.log(String(report))

// Resolve once, validate many
const closure = await resolveProfile('full', { version: '0.21.0' })
closure.versionIri                       // 'https://w3id.org/sstim/0.21.0'
closure.semanticModules.map(m => m.id)
const reports = await Promise.all(files.map(f => validate(f, { closure })))
```

It runs in the browser too: pass Turtle text rather than a path, and caching is
skipped where there is no filesystem. `manifest` resolves from a local checkout
or a frozen release directory instead, which needs no network at all.

When the text comes from elsewhere (a form, a model, a request), pass
`parseTurtle(text)` instead of the string: `validate()` reads a string with no
newline as a file name, and `parseTurtle` never does.

## Finding a term

```bash
npx sstim search 40 Hz              # best match first; no quotes needed
npx sstim explain gamma-40          # one term in full, in every language it is labelled in
npx sstim explain gamma-40 --json   # the same, for a script
```

Search reads the Concept Reference API every release publishes, and ranks a term
whose name or label matches your words above one whose definition only mentions
them. The Python client and the MCP server rank the same way, so a query has one
answer in all three. `explain` takes an IRI, a CURIE, a label, a notation or an
alternative label, tried in that order, so `SMR` is the band it labels and not
the rhythm that lists it as an alternative; a name that fits several terms is
refused with their CURIEs. `--json` prints the same fields, byte for byte, as the
Python client's command.

```js
import { explain, search } from '@sstim/core/terms'   // browser-safe, needs only fetch

for (const match of await search('40 Hz', { limit: 5 })) console.log(match.curie, match.iri)
const term = await explain('gamma-40')
term.labels.pt, term.notations, term.relationships
```

## Describing a stimulus

`Stimulus` writes what a stimulus is, with no clock and no run: what a methods
section, an app's catalogue or a dataset's sidecar needs. It tells you the
smallest profile the description needs, and validates against that one.

```js
import { Stimulus } from '@sstim/core/session'   // browser-safe, depends only on n3

const stimulus = new Stimulus('https://example.org/stimuli/alpha-av/', {
  label: 'Ten minutes of 10 Hz stimulation through sound and light'
})
const alpha = stimulus.signal({ hz: 10 })
stimulus.channel('Audio channel, headphones', { signal: alpha, seconds: 600, carrierHz: 200 })
stimulus.channel('Visual channel, screen', { signal: alpha, seconds: 600 })
stimulus.profile          // 'core'
const turtle = stimulus.toTurtle()
```

A channel's `splDb` or `luminance` moves the description to Core Plus. A
signal's `shape`, and a channel's `modality`, `medium`, `placement`,
`parameter` and `mechanism`, move it to Full, which states them on every
channel. In Node, `await stimulus.write('alpha-av.ttl')` validates against that
profile first and writes nothing if it fails. The Python client emits the same
triples, which shared golden files in both test suites prove.

## Writing a session

`Session` records one stimulation block from any tool that has a clock. It
computes offsets from your clock's readings, sums delivered time from the
playback events, and refuses at the call anything the Full profile would
reject, with the reason. That matters more here than in Python: this runtime
cannot evaluate SHACL-SPARQL, and every such constraint that could apply to a
session record is enforced where the value is written.

```js
import { Session } from '@sstim/core/session'   // browser-safe, depends only on n3

const session = new Session('https://example.org/lab/run-001/', {
  label: '40 Hz auditory steady-state block', duration: 60,
  masterVolume: 0.5, timing: 'audio-hardware', clock: ctx.currentTime
})
const tone = session.signal({ hz: 40, shape: 'sine' })
session.channel('Tone, headphones', {
  modality: 'auditory', medium: 'air-conducted-sound', placement: 'ears',
  signal: tone, parameter: 'amplitude', mechanism: 'amplitude-modulation', carrierHz: 1000
})
session.event('playback-start', { at: ctx.currentTime })
session.close({ at: ctx.currentTime, completed: true })
const turtle = session.toTurtle()
```

In Node, `await session.write('run-001.ttl')` validates first and writes nothing
if it fails. The Python client has the same builder and emits the same triples,
which a shared golden file in the test suites proves. Worked examples for
PsychoPy, jsPsych and Lab Streaming Layer are in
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
  JavaScript and Python
- [`sstim` on PyPI](https://pypi.org/project/sstim/), the Python client, which
  has no SPARQL-constraint limitation
- [The ontology](https://w3id.org/sstim)
- `npx sstim about`: who is behind SSTIM, and how to cite it

The package ships a small smoke test so you can check that the installed
imports work with example data. Run `npm test` from the package directory to
check them without network access.

SSTIM is developed through the
[W3C Sensory Stimulation Vocabulary Community Group](https://www.w3.org/community/sstim/);
Community Group work is not a W3C Recommendation. Development of SSTIM and SSTIM Workbench
is supported by [BioSynCare](https://biosyncare.com); this implies no W3C endorsement of
BioSynCare.

Apache-2.0. SSTIM itself is CC BY 4.0.
