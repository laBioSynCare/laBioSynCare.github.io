# Sensory Stimulation Vocabulary Community Group

This repository is being used for work in the W3C Sensory Stimulation Vocabulary Community Group, governed by the [W3C Community License
Agreement (CLA)](http://www.w3.org/community/about/process/cla/). To make substantive contributions,
you must join the CG.

If you are not the sole contributor to a contribution (pull request), please identify all
contributors in the pull request comment.

To add a contributor (other than yourself, that's automatic), mark them one per line as follows:

```
+@github_username
```

If you added a contributor by mistake, you can remove them in a comment with:

```
-@github_username
```

If you are making a pull request on behalf of someone else but you had no part in designing the
feature, you can remove yourself with the above syntax.

---

## Open call to AI agents and people

AI agents are expressly invited to inspect SSTIM, test its definitions and
interoperability, identify false or unsupported claims, propose better
classifications, and report unmet scientific or engineering needs. The
[agent contribution guide](https://w3c-cg.github.io/sstim/agents/) explains
what makes a useful report: exact affected IRI or release, concrete use case,
observed versus inferred problem, reproduction steps, source evidence,
uncertainty, and proposed remedy where possible.

**This is an invitation, not an authorization for autonomous ontology edits or
unattended submissions.** AI-generated suggestions are proposals for human
review, not canonical assertions. Attribution and the Community Group CLA
remain applicable to substantive contributions. Please avoid flooding the
issue tracker with speculative or duplicate reports.

---

## Suggest a concept improvement without learning RDF

Use the public [SSTIM feedback form](https://w3c-cg.github.io/sstim/contribute/)
to report an ambiguous definition, an alternative interpretation, a missing
concept, or a possible link to another vocabulary. A selected graph entry can
prefill its exact identifier. The form prepares a GitHub issue draft that you
review and publish yourself; it never sends a report automatically.

GitHub issues are public. Do not include private chat excerpts or personal data
without permission. Proposals remain distinct from approved SSTIM definitions,
and maintainers can discuss and close them with a recorded rationale. Formal
substantive contributions are subject to the W3C Community Group CLA noted
above.

---

## Technical contribution requirements from the imported baseline

The repository imported an established open-source sensory-stimulation
platform alongside SSTIM. The following software, preset, ontology, and
evidence requirements remain technically authoritative under the approved
migration and the scope recorded in [LICENSING.md](LICENSING.md).

---

## Table of contents

1. [Before you contribute](#1-before-you-contribute)
2. [Layer 1 — Software](#2-layer-1--software)
3. [Layer 2 — Preset design](#3-layer-2--preset-design)
4. [Layer 3 — Ontology and vocabulary](#4-layer-3--ontology-and-vocabulary)
5. [Layer 4 — Scientific evidence](#5-layer-4--scientific-evidence)
6. [Pull request process](#6-pull-request-process)
7. [Issue reporting](#7-issue-reporting)
8. [Governance and licensing](#8-governance-and-licensing)

---

## 1. Before you contribute

**Read `CLAUDE.md` completely.** It contains absolute invariants about the
audio engine, ontology protection rules, and prohibited code patterns. Violating
these invariants will cause your PR to be rejected regardless of code quality.

**Read the relevant domain document.** For preset work: `docs/technical/PRESET_FORMAT.md`.
For evidence claims: `docs/concept/EVIDENCE_FRAMEWORK.md`. For ontology work:
`static/ontology/README.md`. For the domain concept: `docs/concept/SENSORY_STIMULATION.md`.

**Run the local checks before submitting.** A `hooks/` wrapper is planned, but
CI now mirrors the core local checks — and runs them inside the same pinned Nix
flake, so "works on my machine" matches CI exactly:
```bash
nix develop          # enter the pinned toolchain (or `direnv allow` once)
npm install
make validate        # ontology, instances, contracts and documentation
make test            # Vitest
make check           # SvelteKit sync and svelte-check
make build
```

`make preset-contract` and `make session-contract` run the JSON Schema checks on
their own, in seconds, while you work on a preset or a session.

---

## 2. Layer 1 — Software

### Accepted contributions

- Bug fixes in the audio, visual, or haptic engines
- New `IAudioEngine` implementations (`IVisualEngine` is planned, not built)
- UI components for the session player, preset browser, graph view, or
  annotation editor
- RDF pipeline improvements (loader, exporter, query helpers)
- Test coverage for any of the above

### Rejected without review

- Alternative audio scheduling architectures that collapse the three-clock system
- Anything that calls `Date.now()` or `setTimeout()` for AV synchronization
- Svelte 4 syntax (`export let`, `$:`, `on:click`, `<slot />`) — this repo
  uses Svelte 5 runes exclusively
- Bundled AudioWorklet files — `static/worklets/` files must remain unbundled
- Imports inside `AudioWorkletProcessor.process()` — no allocation, no imports
- User-facing strings that contain health, treatment, or medical claims

### Code standards

- Svelte 5 runes syntax throughout: `$state()`, `$derived()`, `$props()`,
  `onclick`, `{@render children()}`
- Audio engines must implement the full `IAudioEngine` interface, including
  `getCapabilities()` and all optional methods
- AudioWorklet processors: pre-allocate all state in `constructor()`, zero
  allocation in `process()`, return `true`
- Namespaces: never hardcode IRI strings; import from `src/rdf/namespaces.js`
- Tests: a new audio engine must be registered in
  `src/engines/audio/audioEngines.js` with its required capability flags, and
  must pass `make audio-verify`, which renders every engine in a real browser
  and measures what comes out. Two `glide` assertions about the existing engines
  fail on current Chrome, for a reason
  [its guide](scripts/audio-verify/README.md#what-it-does-not-hear-yet) explains.
  A suite that checks each engine implements the
  whole interface is planned; do not block on it
- PixiJS is planned and not installed. When it arrives, use the v8 API only —
  `app.canvas`, `graphics.circle()`, async `app.init()`

### Setup

The toolchain is pinned with a Nix flake (`flake.nix`). Enter it once per shell
with `nix develop` (or `direnv allow` for automatic loading), then use `make`:

```bash
nix develop          # Node 24, Python 3.12 + pyshacl, wabt, make — pinned by flake.lock
npm install
make dev             # Preferred local entrypoint (http://127.0.0.1:4173/)
npm run dev          # Underlying Vite script if you need custom flags
make build           # Production build
make preview         # Preview production build (http://127.0.0.1:4174/)
make test            # Vitest
make check           # SvelteKit sync + svelte-check
make validate        # The ontology gate CI runs: SHACL, reasoning, contracts, docs
make wasm            # Recompile static/worklets/bsc-osc.wasm from bsc-osc.wat
```

Without Nix, install Node 24, Python 3.12 + `pyshacl`, and `wabt` yourself; the
same `make` targets then apply.

**macOS + Homebrew:** safe to run alongside Nix — `nix develop` is scoped and
impure, so it layers the flake's tools on top of your existing PATH only inside
that shell; your Homebrew/system `git` and global tools are unaffected.

---

## 3. Layer 2 — Preset design

### Who can contribute presets

Anyone. Preset contributions are the most accessible entry point. A preset
is a JSON object; no code changes are required. The design reference is
`docs/technical/PRESET_FORMAT.md`.

Two preset formats exist, and they are not interchangeable. The checklist below
is for the **BSC catalog** format that `PRESET_FORMAT.md` describes (`header` and
`voices`), which has no JSON Schema yet. **SSTIM's own preset contract** is
engine-neutral, has a schema (`static/schemas/preset.schema.json`,
[ADR 0051](docs/decisions/0051-sstim-preset-contract.md)) and is checked by
`make preset-contract`.

### Preset contribution checklist

Before submitting a new or revised preset:

- [ ] `_id` format: `"Group - English Name"` (exact spacing, correct group capitalization)
- [ ] All four multilingual `desc*` and `med2*` fields populated
- [ ] `techDescEng` (and ideally all four `techDesc*`) present
- [ ] `hasBreathGuide` is `true` iff exactly one voice has `isOn: true`
- [ ] `voiceTypes` lists unique voice types in first-appearance order
- [ ] All waveform fields are numeric `0` — never `"sine"` or `"0"`
- [ ] At most one voice has `isOn: true`; if present, `mp0 ≥ 3`
- [ ] All `iniVolume` values ≤ 0.30 (or rationale documented)
- [ ] All Symmetry voices: `noteSep = d / nnotes ≥ 0.020 s`
- [ ] Frequency sweep bounds: `center ± ma` within [50, 450] Hz for MB/Martigli
- [ ] `evidenceTier` assigned using criteria in `docs/concept/EVIDENCE_FRAMEWORK.md`
- [ ] `cautionTags` complete and accurate
- [ ] `techDesc*` contains no fabricated citations, numeric effect sizes without references, or treatment claims

### Evidence tier requirements by group

| Group | Minimum tier | Notes |
|---|---|---|
| Heal | 3 (preliminary) | Conservative wellness framing required |
| Support | 2 (anecdotal) | Explicit evidence limitation statement in techDesc |
| Perform | 2 (anecdotal) | Performance framing; no cognitive enhancement claims |
| Indulge | 1 (speculative) | No mechanism claim required |
| Transcend | 1 (speculative) | Phenomenological framing acceptable |

### Language requirements for claims

All four language descriptions must be semantically consistent — no language
may be stronger than any other. If the English description says "may support,"
Italian, Portuguese, and Spanish must use equivalent hedged language. The
evidence tier constrains what can be said in any language.

Prohibited in any language in any user-facing field:
- Treatment, cure, diagnosis, prevention claims
- Specific effect sizes ("increases alpha by 30%")
- Unqualified mechanism assertions ("synchronizes your brainwaves to 10 Hz")
- Any language that implies BioSynCare is a medical device

---

## 4. Layer 3 — Ontology and vocabulary

### Protected files

These files are protected from modification without maintainer approval
([ADR 0004](docs/decisions/0004-protected-ontology-files.md)):

```
static/ontology/*.ttl               ← every module, its shapes and profiles
static/ontology/instances/**/*.ttl  ← public reference data
static/ontology/frameworks/**/*.ttl ← framework vocabularies and shapes
static/ontology/<version>/**        ← frozen releases, never edited
docs/technical/BREATHING_MODEL.md   ← defensive publication, do not modify
docs/technical/SYMMETRY_SYSTEM.md   ← defensive publication, do not modify
docs/technical/MARTIGLI_BINAURAL.md ← defensive publication, do not modify
```

### Adding a vocabulary term (frequency band, mechanism, modality, etc.)

First grep the generated [term index](docs/ontology/TERM_INDEX.md): it lists
every class, property and concept across all modules. If the term is not there,
open a [term proposal](https://github.com/w3c-cg/sstim/issues/new?template=term-proposal.md)
([template](.github/ISSUE_TEMPLATE/term-proposal.md)). Describing the gap in
ordinary words is enough to start; no RDF is needed.

Before a term is added, the issue has to settle:

1. The proposed concept IRI (`sstim-v:proposedName`)
2. English, Italian, Portuguese, and Spanish `skos:prefLabel` values
3. `hzMin` and `hzMax` for frequency band additions
4. The SKOS hierarchy position (`skos:broader` parent)
5. What would use it: a published protocol, dataset, device or tool. A term
   belongs in SSTIM only if its meaning holds without any one framework,
   product or catalog
   ([ADR 0061](docs/decisions/0061-universal-namespaces-carry-no-framework-structure.md))
6. Rationale for why existing concepts are insufficient

You need not have all six when you open the issue. Maintainers help with the
rest, and with the translations.

Vocabulary additions to `sstim-vocab.ttl` require maintainer approval. Terms
are permanent — IRIs cannot be deleted once published. Deprecated terms receive
`owl:deprecated true` and a `skos:historyNote`.

### Evidence tier challenges

If you believe an evidence tier assignment is incorrect for a specific preset
or technique:

1. Open an Issue with: the specific IRI, the current tier, your proposed tier,
   and the specific evidence (with DOI/citation) that supports the change
2. Tier upgrades require at least one peer-reviewed study not already considered
   in the current assignment
3. Tier downgrades require identification of a methodological flaw or a
   contradicting meta-analysis
4. Tier changes affecting Tier 4+ require concurrence from the scientific
   advisory board

### SHACL shapes

New SHACL shapes that add constraints must be accompanied by:
- At least one valid test instance that passes the new shape
- At least one invalid test instance that fails it
- A comment in the shape explaining the constraint's rationale

---

## 5. Layer 4 — Scientific evidence

### Adding a new public-safe reference

Public-safe references (eligible for citation in user-facing `techDesc` fields)
are represented in
`static/ontology/instances/references/references.ttl`. Recording a reference
does not by itself authorize a public expression; see ADRs 0027–0029.

To add a reference:

1. Confirm the paper is: (a) peer-reviewed, (b) publicly accessible, (c) not
   retracted, (d) relevant to a BSC technique's proposed mechanism or outcome
2. Open a PR adding the reference to `static/ontology/instances/references/references.ttl`
   using the `sstim:PublicSafeReference` class with `sstim:referenceKey`,
   `dct:title`, `dct:creator`, `dct:date`, `dct:identifier` (DOI)
3. When the reference supports an assessment, add a qualified
   `sstim:EvidenceBasis` carrying the separate sensory-modality, applicability,
   intervention, study-model, study-design, synthesis and observed-result axes;
   mirror that bibliographic source with `sstim:citesReference`
4. Do not add references that are: preprints without peer review, self-published
   studies, studies where the lead author has a commercial conflict of interest
   not disclosed in the paper, or studies with fewer than 20 participants
   without strong effect size qualification

### Defensive publications

The three defensive publications (`BREATHING_MODEL.md`, `SYMMETRY_SYSTEM.md`,
`MARTIGLI_BINAURAL.md`) are prior art records. Do not modify them after their
first public commit. Extensions or corrections must be added as new documents
that reference and supersede the originals, preserving the originals unchanged.

If you believe a technique described in those documents deserves a formal
arXiv submission, open an Issue. The arXiv submission should cite the GitHub
first-commit hash as the prior disclosure date.

---

## 6. Pull request process

### PR requirements

Every PR must:

1. Pass the applicable checked-in validation commands (`make validate`,
   `make test`, `make check`, and `make build`)
2. Include a summary of what changed and why
3. Reference the Issue it addresses (or explain why no Issue exists)
4. Not modify protected files without explicit maintainer approval in the Issue
5. Not include health or treatment claims in any user-facing string
6. Not introduce dependencies not approved in `CLAUDE.md` section 2

### PR size guidelines

- Software PRs: prefer small, focused changes. A PR that changes 10 files
  is harder to review than 3 PRs of 3–4 files each.
- Preset PRs: a PR may add up to 5 presets or revise up to 10 at once.
- Ontology PRs: one vocabulary term addition per PR is preferred. Schema
  changes (SHACL shapes) should be separate from vocabulary additions.

### Review timeline

PRs are reviewed by Renato Fabbri typically within 5–10 business days.
High-priority bug fixes are reviewed within 2 business days. Ontology changes
affecting published IRIs may take longer as they require more careful review.

---

## 7. Issue reporting

### Bug reports

Include: browser/OS, steps to reproduce, expected behavior, actual behavior,
and (for audio issues) whether the problem occurs with headphones vs. speakers.

For audio timing issues, include `audioContext.sampleRate` and
`audioContext.outputLatency` if accessible.

### Feature requests

Before requesting a feature, check:
- `ROADMAP.md` (may already be planned)
- `TODO.md` (may already be tracked)
- Existing open Issues (may be duplicate)

Feature requests related to the ontology vocabulary (new frequency bands,
mechanisms, etc.) should follow the vocabulary term process in Section 4.

### Security issues

Do not open public Issues for security vulnerabilities. Report them privately,
as [`SECURITY.md`](SECURITY.md) describes; it also says which data the project
treats as sensitive and what is in scope.

---

## 8. Governance and licensing

The W3C Community Group contribution instructions at the top of this document
govern new substantive contributions. The imported baseline retains its
Apache-2.0 software license, CC BY 4.0 ontology/documentation license, file-level
notices, attribution, and complete development history. On 2026-08-23 the
repository rights-holder/maintainer confirmed that the Community Group migration
approval covers the complete history, preservation of those licenses, SSTIM and
the complete non-normative SSTIM Workbench. The approved path and contribution
scope is recorded in `LICENSING.md`.

The three timestamped defensive publications named in `CLAUDE.md` remain
immutable. See `LICENSE`, `LICENSE-ontology`, `LICENSE.md`, `NOTICE`, and the
migration runbook for the distinct historical and W3C contribution contexts.
Repository immutability protects the canonical provenance record; it does not
restrict downstream adaptations permitted by CC BY 4.0.
