# SSTIM RDF Knowledge-Representation Improvement Plan

**Status:** standing plan for internal ontology maturity. It owns the semantic
work sequence and release gates; [PUBLICATION_AND_INTERLINKING_PLAN.md](PUBLICATION_AND_INTERLINKING_PLAN.md)
owns outward-facing publication. What actually shipped per release is in
[`CHANGELOG.md`](../../CHANGELOG.md) — this document is not a completion ledger,
and phase numbering below is dependency order, not a version.

**Primary audit:** [RDF knowledge-representation audit, 2026-07-13](reviews/2026-07-13-rdf-knowledge-representation-audit.md)

**Latest review:** [What a green gate does not see, 2026-09-30](reviews/2026-09-30-what-a-green-gate-does-not-see.md),
findings GB-01 to GB-11, with GB-12 and GB-13 added while closing them. All
thirteen are closed in [§1.6](#16-close-what-a-green-gate-does-not-see).

For the implemented baseline and the ordered work that remains after the
`0.22.0` release, start with the maintained
[current-state summary](CURRENT_STATE.md). This plan preserves the dependency
logic and acceptance gates; it is not a claim that every bullet is still open.

## Objective

Make SSTIM's OWL, SKOS, SHACL, JSON-LD, instance data, application serializers,
and external profiles express one testable contract. The next milestone is not
the largest possible vocabulary. It is a trustworthy path from an executable
stimulus specification to an actual session, an event timeline, qualified user
observations, and optional standards-based research exports.

The graph audited on 2026-07-13 had a sound base: stable IRIs, seven live files,
immutable release snapshots, claim-scoped evidence, conservative safety
language, useful modeling levels, and substantial automated validation. The
current suite has since become the manifest-owned modular architecture
summarized in `CURRENT_STATE.md`. The audit found that runtime serializers and
documentation did not yet obey all of those contracts; the unresolved contract
repairs still precede term growth.

## Planning principles

1. **SSTIM is the source semantic model.** HED, BIDS, NWB, JSON-LD, and other
   formats are validated projections or bindings, never accidental sources of
   SSTIM meaning.
2. **Observation is not evidence, and temporal association is not causation.**
   A participant report remains a report until a separate, governed assessment
   produces an evidence claim.
3. **OWL is used for inference; SHACL and JSON Schema are used for data
   contracts.** Domains and ranges must not be written as if they were form
   validation rules.
4. **Runtime RDF is a product surface.** Every downloadable or publishable graph
   must be tested, not just the hand-curated fixture that resembles it.
5. **Synthetic fixtures come first.** No real participant observation enters the
   repository or a public graph before the privacy profile is approved.
6. **Each semantic change is reviewed as a synchronized set.** OWL/SKOS, SHACL,
   context, fixtures, competency questions, migration notes, and application
   mappings change together.

## Audit-finding coverage

Every finding in the primary audit maps to at least one phase below. A phase is
not complete until the dispositions of its findings are implemented or
explicitly re-scoped with a recorded reason.

| Finding | Short name | Resolved in |
|---|---|---|
| KR-01 | Sensory Field export not SHACL-conformant | 0.1 |
| KR-02 | Three incompatible session contracts | 0.2 |
| KR-03 | Self-report model unsafe for stated use | 2.1–2.3 |
| KR-04 | Public-claim gate approves wrong evidence | 1.2d (closed); ladder redesign remains 1.2b–1.2c |
| KR-05 | OWL domains contradict definitions | 1.1 |
| KR-06 | `EvidenceClaim` overloaded | 1.2a |
| KR-07 | Patch/preset validation weaker than claim | 1.3 (closed) |
| KR-08 | Outcome prose inside physical categories | 1.4 |
| KR-09 | Overstated `exactMatch` alignments | 1.4 |
| KR-10 | Ordered/controlled values collapse to literals | 1.3, 1.4 |
| KR-11 | Weak evidence review/provenance model | 1.2a |
| KR-12 | Web Annotation RDF and privacy defaults | 1.5 |
| KR-13 | Flattened ecosystem relationships/consent | 1.5 |
| KR-14 | Release status and validation-coverage gaps | 0.3, 1.1 |
| KR-15 | Ambiguous parallel technique identifiers | 1.4 |
| KR-16 | Uneven language and fixture coverage | 1.4, 2.3, 4 |
| KR-17 | Runtime mapping mints undeclared IRIs | 0.1, 0.3 |

## Work sequence

### Phase 0 — restore truth across existing contracts

This phase changes no public meaning unless a separate semantic change set is
approved. It makes existing claims testable and stops non-conformant output.

#### 0.1 Runtime RDF conformance

**`[~]` Substantially done; one bullet blocked on 1.5 — see the gate status
below.** Carrying no marker at all is what let a compression pass skip this
section while a finding inside it was recorded as closed.

- Add golden-output tests for Sensory Field, Patch Studio semantic links, Web
  Annotations, and future session exports. `[~]` — Sensory Field, the Patch
  Studio/Field semantic registries and the session projection are done; Web
  Annotations wait on shapes that do not exist (KR-12, phase 1.5).
- Run SSTIM SHACL and unresolved-local-IRI checks on generated graphs in CI.
- Cover a state matrix: visual only, audio only, depth, blinking, monaural,
  binaural, and mixed fields.
- Keep the now-conformant Sensory Field generator and its committed fixture in
  lockstep. Extend its state matrix without weakening the applicable SHACL or
  unresolved-local-IRI checks.
- Never add placeholder `EvidenceClaim` metadata simply to make validation
  green. A delivery record with no hypothesis should have no effect claim.

**Gate P0-A:** every public/downloadable runtime graph passes its applicable
SHACL profile, local-IRI resolution, and graph-specific golden assertions.

**Gate P0-A status, 2026-08-17: two of three emitters, third blocked by design.**
The repository contains exactly three files that construct RDF for output —
`src/session/sessionProjection.js`, `src/ui/field/exposureProfile.js`, and
`src/rdf/annotations/annotationRdf.js`. The first two have SHACL conformance
suites over a state matrix (`*.shacl.test.js`, run by `make test`). The third has
no SHACL test because **SSTIM declares no Web Annotation shapes at all**: there is
no `oa:` prefix in `sstim-shapes.ttl`, so there is nothing to validate against.
Writing them means first settling the annotation shape and privacy defaults,
which is KR-12 in 1.5 and depends on ADR 0031's public/private split. It is
tracked there rather than here, and minting shapes to turn this gate green ahead
of that decision would invert the order. Local-IRI resolution is covered for both
lookup registries by the KR-17 test in `src/ui/creator/semantic.test.js`.

The [fourth-pass review](reviews/2026-08-17-fourth-pass.md) reported this gate as
two of five emitters with three cheap fixes outstanding. That count included two
display lookup tables that emit no RDF and missed an existing test in a
neighbouring directory; the review carries the correction and the evidence.

#### 0.2 Establish one native session contract

**`[x]` Done 2026-08-13, with the ontology half of KR-03 explicitly deferred —
see below.**

The five deliverables — versioned schema, derivable stable ids, execution record
on the engine clock, a declared output guarantee, and a corrected
`SESSION_MODEL.md` — all shipped; the schema and
[ADR 0048](../decisions/0048-session-events-and-qualified-observations.md) are
the record of what they became.

**Gate P0-B: passing.** `make session-contract` checks that every golden bundle
validates, that the projection accounts for every leaf field, that only
synthetic/public-safe bundles are committed, and that the round trip preserves
ids, event order and declared hashes.
`src/session/sessionProjection.shacl.test.js` validates every projected graph
against the Full shape closure under `make test`.

**The term gap this opened is now closed.** The projection was partial by
construction — SSTIM declared no term for an event, instrument provenance, the
six response states, a qualified unwanted experience, or a privacy profile — and
rather than mint undeclared IRIs (the KR-17 failure) it withheld those fields and
named the term each needed. `make session-contract` printed 18. ADR 0048 added
them the same day, taking the generated list from 18 to 5, and what remains is
mostly deliberate: the privacy profile travels beside the graph rather than in
it, and free text stays out of exports by default.

#### 0.3 Repair contexts, namespaces, and release controls

- Remove unsafe global JSON-LD coercions for DCTERMS properties whose values
  legitimately vary (`date`, `dateTime`, `gYear`, IRI, and literal).
- Add JSON-LD expand/compact/isomorphism fixtures for ontology metadata,
  references, sessions, reports, exposures, and Web Annotations.
- Generate or validate JavaScript namespace factories, JSON-LD prefixes, graph
  IRIs, and documentation from one registry.
- Reject undeclared Patch Studio semantic targets and unknown parameters rather
  than minting arbitrary SSTIM IRIs.
- Require all live modules to carry the same development version. Reject `-dev`
  snapshots, require release metadata/version IRI at snapshot time, and ensure
  development sources are not marked released.

**Gate P0-C:** context fixtures preserve datatypes and node kinds; namespace
parity and whole-set version checks run in CI; snapshot dry-run failures are
covered by tests.

### Phase 1 — repair core semantics and validation

#### 1.1 OWL domain/range and category audit

> **Status 2026-08-14 — KR-05 closed.** The domain contradictions the audit named
> were repaired in 0.11.0: `hasExposureProfile`, `hasBodyPlacement`,
> `hasPerceptualGain`/`Loss` and `hasExposureLimit` carry union domains, and
> `hasKnowledgeStatus` carries none, which is the disposition's "no domain plus
> SHACL target rules" option. What was missing is the other half of the
> disposition — the entailment fixtures — now `make entailment-check`: HermiT
> materializes class assertions over the Full closure plus every committed
> instance, and three queries fail the build if a union domain ever infers a
> named type.
>
> This is not theoretical. Three committed exploratory protocols — the
> silence/darkness baseline, the wifi EM field hypothesis, and the smell/taste
> device boundary — use `hasExposureProfile` while deliberately *not* being
> sensory-typed, because ADR 0034 reparented `ExploratoryProtocol` so that a
> baseline defined by the absence of stimulation stops being a stimulation by
> inheritance. Narrowing that domain back to one class re-infers
> `sstim:Stimulation` on all three; the gate was verified by doing exactly that.

Closed with KR-05: the domain mismatches, the entailment tests that detect an
unintended inferred type (`make entailment-check`), the physical-medium versus
cue-arrangement split (`sstim-ex:deliveryMedium` beside
`sstim-ex:hasStimulusPattern`), and single-module ownership of the upper-model
axioms (`make module-boundaries`).

**Still open.** Add a pinned minimal BFO/OBI/IAO/PROV import closure for CI
reasoning, or narrow the documentation explicitly to the local-graph consistency
claim that `make reason` actually makes.

#### 1.2 Refactor evidence and public-claim governance

**1.2a — Evidence roles and provenance
([ADR 0027](../decisions/0027-evidence-claim-family-and-public-claim-gate.md))**

> **`[x]` Implemented 2026-07-14 (ADR 0027 accepted).** Term layer, all 38
> ledger nodes migrated (8 assessment revisions, 3 knowledge-status assertions,
> 24 role statements, 3 retired), rewritten SHACL, a conformant Sensory Field
> exporter (KR-01 closed), and positive/negative fixtures all landed and pass
> `make validate`. Resolves KR-06 and the evidence-role/provenance half of KR-11.
> Deferred as documented: the generated 0.7 compatibility view (a dist-only
> build artifact) and re-assessment of migrated tiers under a dedicated rubric.
> KR-04 was then closed by [ADR 0050](../decisions/0050-public-claim-applicability-contract.md)
> (phase 1.2d), which hardened the existing gate rather than waiting for the
> ladder redesign; the facet-based redesign in ADRs 0028–0029 remains open and
> is unaffected.

Closed by ADR 0027: the claim-family split, `evaluatesSubject` replacing the
directionally misleading `supportsRelation`, one atomic bounded proposition and
explicit outcome per assessment, the overloaded legacy tags deprecated,
assessment/search/review modelled as PROV activities generating immutable
records, and scoped search findings permitted only from a reproducible search
record.

**Still open.** Recalculate migrated evidence tier and claim direction under the
versioned rubric — the migration carried the legacy editorial rating forward
under `method/adr-0027-migration/1` rather than inventing a re-assessment, and
that re-assessment has not been done.

**1.2b — Policy-neutral claim semantics
([ADR 0028](../decisions/0028-atomic-claim-propositions-and-public-expressions.md))**

- Separate atomic claim propositions from exact rendered/translated public
  expressions and their revisions.
- Replace the scalar C0–C5 authorization ladder with non-exclusive facets for
  subject-matter domain, attribution/generalization, epistemic force,
  expression form, and communicative role/polarity. Keep legacy C labels only
  as reviewed migration hints.
- Represent policy-scoped authorization decisions without embedding product
  thresholds or legal conclusions in SSTIM core semantics.

**1.2c — BSC Lab publication policy
([ADR 0029](../decisions/0029-bsc-lab-public-claim-publication-profile.md))**

- Define a versioned BSC policy/profile whose obligations accumulate across
  all claim facets and whose prohibitions override permissions.
- Bind authorization to exact expression/proposition revisions, an identified
  evidence corpus, explicit applicability, consent where relevant, and a
  controlled release surface.
- Build the trusted input and public-copy inventory outside RDF, then validate
  the selected dataset and policy/as-of date with BSC-specific SHACL and
  adversarial fixtures.

**1.2d — The public-claim applicability contract
([ADR 0050](../decisions/0050-public-claim-applicability-contract.md))**

> **`[x]` Implemented 2026-08-15 (ADR 0050 accepted). Closes KR-04.** The gate on
> `sstim-sh:BscCatalogPresetShape` asked one question — does some claim linked by
> the deprecated `supportsRelation` reach the required tier — and so accepted a
> well-evidenced refutation, a claim about another subject, evidence from another
> modality, unreviewed or withdrawn evidence, and a borrowed citation. It is now
> a conjunction of eight clauses covering direction, strength, subject, context,
> population, modality, citation integrity, and review/currency, all of which one
> assessment must satisfy.
>
> Because no `EvidenceReviewDecision` exists anywhere in SSTIM, **no claim can
> currently authorize C3 or C5**. That is intended: no evidence review has been
> run, so the honest count of presets entitled to a public structure/function
> claim is zero. Nothing breaks today because nothing claims above C1 — which is
> also why the gate has never fired on committed data, and why
> `scripts/public-claim-gate-negative.py` (16 adversarial cases, 10 clauses, 2
> positive controls, itself mutation-tested) is the only thing that can tell a
> working clause from a deleted one.
>
> This hardens the existing ladder. It does not adopt or pre-empt the facet-based
> redesign in 1.2b–1.2c; those clauses are about applicability, not about which
> ladder measures the claim, so they carry over. Population is checked for
> declaration rather than compatibility, since presets state no target
> population — that axis opens when they do.

#### 1.3 Complete the executable-parameter contract

**`[x]` Implemented 2026-08-15 ([ADR 0051](../decisions/0051-sstim-preset-contract.md)).
Closes KR-07.** SSTIM now has its own preset contract,
[`static/schemas/preset.schema.json`](../../static/schemas/preset.schema.json)
(`sstim-preset-1`): modality-declaring components rather than audio voices,
parameters named with their units, one breath pointer instead of two coupled
flags, and no application product envelope. It takes the numeric parameter
ranges from the BioSynCare catalog format and nothing else — that format is one
audio-only application's incremental history, not a standard, and SSTIM reads it
as an input rather than conforming to it.

The four SHACL gaps the audit named are closed: a six-voice ceiling, the 35 Hz
beat limit with its gamma-40 exception, the 50 Hz Symmetry pulse-rate limit, and
a rationale requirement above the 0.30 conservative volume. Two documented
ranges the shapes had drifted from (carriers, Symmetry base note) now match.

The matrix is executed rather than tabulated: `make preset-contract` reads every
bound out of the schema, the shapes and the format document and compares them —
12 parameters against SHACL, 11 against the documented ranges — so a bound
changed in one place fails until the others follow. The same gate carries the
application-validation leg (beat frequency, pulse rate, breath reference, unique
ids, level rationale) with 25 adversarial cases and 8 positive controls.

Open, with reasons recorded in the ADR: panning and waveform selection have no
SSTIM property at all and need a design pass rather than a transcription. A
multi-modal component does project to RDF today, through the generic
`sstim:composedOfTrack`; what remains is that it and the catalog-profile
`sstim:composedOf` share the domain `sstim:Preset` with nothing marking which
profile a preset follows. See
[SSTIM_DIRECTIONS.md](SSTIM_DIRECTIONS.md). *Resolved 2026-10-06 by
[ADR 0061](../decisions/0061-universal-namespaces-carry-no-framework-structure.md):
`sstim:composedOf` is deprecated in favour of `sstim:composedOfTrack`, and a BSC
catalog preset is the one that names a `bsc-v:inGroup`.*

Closed by ADR 0051: the parameter matrix, executed rather than tabulated
(`make preset-contract` reads every bound from the schema, the shapes and the
format document and compares them); and the voice-count, binaural-difference,
target-frequency, Symmetry-rate and conservative-gain constraints. The
reproducibility metadata — generator and application version, assets, checksums,
declared level — shipped on the session side in
[ADR 0048](../decisions/0048-session-events-and-qualified-observations.md),
where execution actually happens.

**Still open.**

- Visual-flicker and haptic constraints. Both are named in this phase and
  neither has an SSTIM parameter to constrain; see
  [design directions](SSTIM_DIRECTIONS.md) §1, §2 and §5.
- Link RDF controlled values to their concept IRIs, keeping application numeric
  codes only as versioned adapter values. The BSC catalog's
  `bsc-v:permutationFunction` (formerly `sstim:`, ADR 0061) is still an ordinal
  where SSTIM's schema uses a named enum.

#### 1.4 Repair SKOS and external mappings

> **Status 2026-08-15 — KR-08 and KR-09 both closed. Phase 1.4 complete.**
> The downgrades landed earlier: no `skos:exactMatch` assertion remains, and the
> eleven external mappings are `closeMatch` or `relatedMatch`. The missing half
> was provenance — the rationale lived only in Turtle comments, which no
> consumer can read. Each mapping now carries an `owl:Axiom` annotation with the
> source item, the date it was last verified, the reviewer where one is on
> record, and why it is not `exactMatch`. The plain triples are untouched, so
> nothing consuming them changes.
>
> `dct:date` is a verification date, not a source revision id: Wikidata
> revisions were not recorded at verification time, and inventing them would be
> worse than naming the date that was.
>
> **KR-08 closed 2026-08-15 by
> [ADR 0049](../decisions/0049-neural-oscillations-and-frequency-ambits.md)**, and
> not as the audit framed it. The scheme was never conflated: a band is a Hz
> interval throughout, and `alpha10` and `gamma40` sit in it naming no rhythm.
> What was missing was a term for the rhythm, now
> `sstim-v:NeuralOscillationScheme`. The outcome prose left the bands for the
> rhythms as evidence claims or dated `noKnownEvidenceInSSTIM` assertions —
> three sourced, seven not, none deleted — and `make band-scope-notes` checks
> both that no band claims an outcome and that no association silently vanished.
> With the rhythm as subject, four of the five Wikidata mappings reached
> `exactMatch`; beta stayed `closeMatch` because the item spans a range SSTIM
> splits.

Closed by ADR 0049: the target/oscillation separation, outcome prose removed
from the band definitions, explicit primary and secondary target roles
(`sstim:primaryFrequencyBand`, never triple order), both ends of every mapping
identified in a scheme, every `exactMatch` re-audited, and per-mapping
provenance as `owl:Axiom` annotations.

**Still open.**

- Clarify how vendor-neutral technique concepts relate to framework-specific
  techniques and implementation voice types using domain properties.
- Honest per-scheme language-coverage targets, translation review, aliases, and
  locale-aware label fallback — this is KR-16, which remains open here and in
  2.3 and Phase 4. Use hierarchy or SKOS Collections only where a genuine
  generic or grouping relation exists.

  *Measured, completed and gated 2026-08-18, in that order.* The metric came
  first — `make language-coverage` found 269 of 545 concepts carrying all four
  languages — and the remaining 276 were translated the same day, so the gate
  now reports 100% and guards against regression rather than tracking debt.

  What remains of KR-16 is narrower and should not be confused with coverage:
  the 276 new labels have had **no native review** (nor have the twelve ADR
  0061 added, the 237 ADRs 0063 and 0064 added, or the 30 ADR 0066 added),
  `skos:definition` is English-only for all 645 concepts by deliberate
  decision, and `skos:altLabel` coverage is 90 labels on 66 of the 645
  concepts, all English, measured 2026-10-16
  (15 on 8 when first counted): thin, but not the zero this said until it was measured. Locale-aware label fallback in the
  application is also untouched. So the *label-coverage* half of this item is
  closed and the *quality, alias and runtime* halves are not.

#### 1.5 Repair privacy-sensitive RDF surfaces

> **Ecosystem F1–F2 implemented 2026-07-15 ([ADR 0031](../decisions/0031-qualified-ecosystem-records.md)).**
> Qualified relationships/memberships, a retractable approved public
> projection, private append-only audit policy, closed artifact profile, and
> isolated synthetic/adversarial fixtures are implemented. F3 synthetic
> repository plumbing is staged, but the external mutable store and
> loader/dereferencing/admission path for real live-only records are not; the
> stable term release, F4 real data, and Web Annotation/KR-12 portion remain
> open.

- Model Web Annotation text with `oa:bodyValue` or `oa:TextualBody`, enumerate
  valid motivations, and validate target IRIs.
- Default annotations to private and fail closed on invalid visibility.
- Separate authentication IDs from public agent identifiers; public identity
  linkage requires explicit consent.
- Reify ecosystem relationships/engagements so agent, target, type, source,
  purpose, curator, and consent decision remain associated.
- Represent notification, response, amendment, and withdrawal as append-only
  PROV activities in the private operational audit rather than overwritten
  strings; publish only the retractable approved current-state projection.

> **Re-measured 2026-09-30 (GB-03 below).** The RDF export separates the
> authentication ID, but the stored public annotation does not: the ID is
> world-readable in Firestore, and it reverses the export's pseudonym.

#### 1.6 Close what a green gate does not see

Source: the [2026-09-30 review](reviews/2026-09-30-what-a-green-gate-does-not-see.md),
which holds the evidence and reproduction for each item. Every finding is present
on a commit that passes `make validate`.

Items are taken one at a time, in this order, and each closes separately. An
item marked *protected* edits files under CLAUDE.md §3.4, so it waits for an
explicit instruction naming each file.

- [x] **GB-01 Namespace neutrality** (*protected*; decide before 0.19.0 is cut).
  *Decided 2026-10-05 in
  [ADR 0061](../decisions/0061-universal-namespaces-carry-no-framework-structure.md):
  BSC's structure moves to a BSC framework vocabulary outside the manifest, and
  implementation status becomes neutral and scoped. [Directions](SSTIM_DIRECTIONS.md)
  §3 names the set. The migration was a 0.19.0 release gate, tracked in
  `TODO.md`. Migrated 2026-10-06 for 0.19.0, with every moved term
  deprecated in place; Directions §3 records what moved and what stayed. The
  upstream route for the BSC vocabulary,
  [perma-id/w3id.org#6827](https://github.com/perma-id/w3id.org/pull/6827), is
  the step that was left before 0.19.0; it merged on 2026-10-09. The release review on 2026-10-07 found five
  more definitions and the notes of 14 terms that still depended on BSC or
  recorded its status, now neutral too (ADR 0061's implementation note).*
  BSC preset groups, `hasBreathGuide` and four "BSC Lab" knowledge-status values
  live in the universal namespaces.
  - *Next step:* extend [Directions](SSTIM_DIRECTIONS.md) §3 to name these
    terms, then an ADR choosing between moving them and keeping them with an
    explicit statement that they are an implementation profile.
  - *Done when* the decision is recorded; the migration may follow in a later
    release.
- [x] **GB-02 SHACL coverage** (*protected*: `sstim-shapes.ttl`,
  `sstim-evidence.ttl`). 83 of 273 live properties and 6 instantiated classes
  have no constraint. *Closed 2026-10-06 for 0.19.0. Measured again
  by `make shacl-coverage`, it was 84 properties and 13 classes: the review
  matched IRIs as substrings, so `sstim:hasSignal` passed as a prefix of
  `sstim:hasSignalShape`, and it counted a class as constrained when a shape
  merely named it, as `sh:not [ sh:class X ]` does. Every current property now
  has a range shape (a record-valued range also accepts an IRI the graph does
  not type, since records are often described in another graph; example 04
  needs exactly that), and the 13 classes have shapes taken from their
  definitions and ADR 0027, including the role rules for exposure statements
  that ADR 0027 described and nobody wrote. `make shacl-gb-02` rejects all five
  of the review's triples on the real data, each for its own reason, and one
  synthetic record per new rule. Both gates are in `make validate`, with no
  allowlist entries. `independencePolicy` and `reviewRubric` take `prov:Plan`.*
  - *Next step:* a coverage gate with a reasoned allowlist; baseline
    constraints taken from each declared range and reviewed by hand; the
    review's adversarial triples as a negative fixture; ranges for
    `independencePolicy` and `reviewRubric`.
  - *Done when* the gate is in `make validate`, and the fixture fails for all
    four of its reasons.
- [x] **GB-03 Annotation identity.** Completes the KR-12 bullet on
  authentication IDs (§1.5). *Closed 2026-10-07. A note's full record is its
  author's, at `users/{uid}/annotations/{id}`, and only they can read it. A
  public note also has a copy at `publicAnnotations/{id}` holding its text,
  target, dates and, only if the author chose to sign, the name on the
  account; the rules check that name against the ID token and refuse the
  email address's local part. The copy holds no account ID but an author key
  (SHA-256 of a prefix, the ID and the note's id) that the rules recompute, so
  only the author can write or withdraw it and no reader can link two
  anonymous notes. The RDF pseudonym therefore needs no secret: no public
  record holds the ID it is computed from. Legacy documents are readable by
  their owner only and closed to writes, and move to the new shape on their
  owner's next visit; the live count of public ones was 0. The rules went
  out in the planned order: both shapes accepted (ruleset `c201ac61`), the
  app, then the legacy collection closed (ruleset `8adce48e`).
  `make firestore-rules-test` runs eleven cases under the Firestore emulator;
  one caught a delete rule that would have refused every edit of a private
  note.*
  - *Decided 2026-10-06 (Renato):* the author of a public comment chooses
    whether it shows their name; if not, it shows "anonymous". No pseudonym
    scheme is needed. Either way the public copy carries neither the account ID
    nor a name derived from the email address.
  - *Next step:* take the authentication ID out of world-readable fields; drop
    the email-derived public name; add the name-or-anonymous choice and label
    what "Public" shows; migrate existing documents; deploy the rules in an
    order the live app survives (both shapes accepted, then the app, then the
    stricter rules).
  - *Done when* a signed-out reader can obtain neither the ID nor the email
    local part.
- [x] **GB-04 Default-graph SPARQL in the Workbench.** *Closed 2026-10-07.
  `src/rdf/query.js` hands Comunica a source whose default graph is the RDF
  merge of the store's own default graph and the authoritative named graphs,
  each triple once: every ontology module and every committed public instance
  source, as listed by the loader (`AUTHORITATIVE_GRAPH_IRIS`). Decided: the
  live ecosystem projection stays out, because it is external and mutable and
  the same query would answer differently from day to day; annotation graphs
  stay out under CLAUDE.md §5.5. Both remain reachable through `GRAPH`.
  `src/rdf/defaultGraph.test.js` reads PRESET_QUERY and SUBBANDS_QUERY out of
  CLAUDE.md and checks their row counts against counts taken from the store;
  in the real page they return 5 and 4 rows, where they returned 0 and 1.
  CLAUDE.md §5.3 and the SPARQL page's guidance say so.*
  - *Next step:* a union view over the authoritative graphs only, excluding
    annotation graphs and with an explicit decision on the live ecosystem
    projection; correct CLAUDE.md §5.3.
  - *Done when* a test runs the CLAUDE.md queries and checks their row counts.
- [x] **GB-05 Neuromodulation exclusions** (*protected*:
  `sstim-neuromodulation.ttl`, `sstim-shapes.ttl`). *Released in 0.21.0. It
  was left out of 0.20.0, which the maintainer chose to cut on 2026-10-19
  without it, and moved to the 0.21.0 line. Closed 2026-11-01 by
  [ADR 0068](../decisions/0068-neurostimulation-excludes-self-directed-neuromodulation.md):
  the four steps below are done. `make disjointness-check` runs HermiT on both
  fixtures inside `make validate` and fails when the axiom is removed.*
  - *Decided 2026-10-29 by the maintainer in session* ("your Neurostimulation
    proposal"; implementation deferred, this entry is the task). The true
    disjointness is the one `sstim:Neurostimulation`'s own definition states:
    it is delivered without the individual's active self-regulation, and
    `sstim:SensoryNeurostimulation`'s scope note already calls that
    "Neurostimulation's own exclusion of self-directed cases".
    Interventional and self-directed neuromodulation stay overlapping, as
    ADR 0036 §4 decided: not disjoint, because some cases blur, such as
    paced-breathing guidance, which is guided-following and self-regulation
    at once. The maintainer chose "Neurostimulation vs self-directed" over
    making interventional and self-directed disjoint, and has already named
    both files for modification.
  - *Next step, in order:*
    1. `sstim-neuromodulation.ttl`: `sstim:Neurostimulation owl:disjointWith
       sstim:SelfDirectedNeuromodulation`, with a `skos:historyNote` naming
       0.21.0 and the ADR below. Nothing more at the process layer:
       `SensoryNeurostimulation` inherits it as a subclass.
    2. `sstim-shapes.ttl`: a SHACL-SPARQL constraint on
       `sstim:NeurostimulationTechnique` rejecting
       `sstim:participantEngagementMode sstim-v:engagementActiveSelfRegulatory`.
       Measured 2026-10-29 over the modules and every committed instance: no
       neurostimulation technique carries that mode, and the three that do
       (`techNeurofeedback`, `techBiofeedback`, `techSonification`) are not
       neurostimulation techniques, so no record changes.
    3. Fixtures in both directions under `test/fixtures/rdf/disjointness/`:
       one individual typed `Neurostimulation` and
       `SelfDirectedNeuromodulation`, which HermiT must reject as
       inconsistent; one typed `InterventionalNeuromodulation` and
       `SelfDirectedNeuromodulation`, which must stay consistent, so the
       overlap ADR 0036 kept cannot be closed by accident. A
       `make disjointness-check` target runs ROBOT once per fixture over the
       Full semantic modules, requires the first to fail with an
       inconsistency (not merely to fail) and the second to pass, and joins
       `RELEASE_SOURCE_VALIDATION_TARGETS`. Add one adversarial SHACL case for
       step 2 where the shape tests live.
    4. An ADR amending ADR 0036 §4: which exclusion is disjointness and why
       the other is not, with an index row.
  - *Done when* HermiT rejects a process typed both `Neurostimulation` and
    `SelfDirectedNeuromodulation`, still accepts one typed interventional and
    self-directed, and the technique rule rejects its adversarial case.
- [x] **GB-06 Deprecation hygiene** (*protected*). *Closed 2026-10-06 for
  0.19.0: of the 25 deprecated terms without `dct:isReplacedBy`, 12 now
  name a successor and 13 say they have none and why (`hapticPattern` already
  did), the public data no longer asserts `supportsRelation`, and the
  quality audit fails on any of the three regressing. The alias had stayed in the
  data because the shape that checked it used `sh:equals` on every claim, which
  made the deprecated term mandatory.*
  - *Next step:* `dct:isReplacedBy` for every deprecated term that has a
    replacement, and a stated "no replacement" for the rest. Decide whether the
    public data keeps asserting `supportsRelation`, and correct its "during
    0.7.x" wording.
  - *Done when* no deprecated term is silent about its successor.
- [x] **GB-07 Documentation drift** (partly *protected*: `sstim-core.ttl`).
  *Closed 2026-10-06. The Kernel's declaration comments say 63 reused terms and
  43 annotation properties and 1 datatype, as declared; its history notes run
  newest first and gained the missing 0.8.0 entry (0.4.0 was the exposure
  module's own version, never a suite release, so it has none). CURRENT_STATE
  says five presets and eleven references, and CLAUDE.md §4.3 calls the band
  values notations. The truth audit now checks CURRENT_STATE's four instance
  totals and that every frozen release has a Kernel note, newest first. The
  `dct:modified` question is settled as designed: the development line carries
  its last release date, now documented in the ontology README.*
  - *Next step:* correct the CURRENT_STATE instance totals, CLAUDE.md §4.3, and
    the Kernel's declaration counts and history-note order; settle the
    `dct:modified` question.
  - *Done when* the truth audit also checks the CURRENT_STATE instance totals.
- [x] **GB-08 Source links** (*protected*; 20 files). *Closed 2026-10-06 for
  0.19.0, as it was being prepared. 152 links in 23 live files then named `w3c-cg/sstim`: 147
  were pinned to `v0.18.0`, the previous release's tag, one to a published commit (ADR 0061, which no release
  holds yet), the repository root, and three `void.ttl` landing pages that stay
  on `main` because their datasets change between releases. All 39 distinct
  URLs answered 200. `make source-links` fails on a branch or the legacy
  repository, release preparation re-pins modules and profiles to the release's
  tag, and the release dry run rehearses that.*
  - *Next step:* on the development line, point at `w3c-cg/sstim`, pinned to a
    tag or a persistent route rather than `main`.
  - *Done when* no live module links to a moving branch.
- [x] **GB-09 Frozen serializations.** *Closed 2026-10-10, when
  perma-id/w3id.org#6827 (merged 2026-10-09) was measured live: `/sstim/0.18.0`
  serves Turtle, JSON-LD, RDF/XML or an HTML release page as asked, named Turtle
  leads, anything else gets Turtle, and `/sstim/context.jsonld` serves the live
  context. The interim note is gone from static/ontology/README.md.*
  *Step 1 done 2026-10-06, narrowed: each frozen release's version document
  (its namespace catalogue, or the Kernel file before 0.13.0) gets JSON-LD and
  RDF/XML at deploy, verified isomorphic, with every frozen Turtle file proved
  unchanged (`make publish-releases`, rehearsed in `make validate`). Deriving
  all 428 files took 51 minutes, nearly all of it isomorphism proofs for the
  shapes files; the version documents take half a minute.*
  *Step 2 staged the same day: the generated snapshot region negotiates the
  version IRI (JSON-LD, RDF/XML, an HTML release page rendered from the
  snapshot's own README, and Turtle for anything else, so no 406 is added), and
  its self-check now executes the conditions under seven Accept values per
  release. Submitted on 2026-10-07 in perma-id/w3id.org#6827, at Renato's
  request, with the BSC routes.*
  *The context's coverage check already existed: the quality audit fails on any
  local OWL term, deprecated or not, without a compact term ("no compact term
  for"), and it fired on a test removal. The review missed it; only the route
  remains.*
  *Step 3 decided 2026-10-06 (Renato): `/sstim/context.jsonld` serves the live
  context, recorded as ADR 0060's one exception, and is staged in the mirror.*
  - *Next step:* when perma-id/w3id.org#6827 merges (steps 2 and 3 joined it
    on 2026-10-07, with named Turtle now leading every negotiated route),
    measure it live and drop the interim "until then use the site copy" note
    from static/ontology/README.md.
  - *Done when* `/sstim/<version>` negotiates like `/sstim`.
- [x] **GB-10 Presets page neutrality** (after GB-01). *Closed 2026-10-07.
  The query requires only a label, as `PresetShape` does; version, band, group
  and breath guide are optional, and a preset without catalog voice types shows
  its track kinds. A test validates a visual-and-haptic preset with no version
  or band against `PresetShape` and finds it listed. Doing so found a Comunica
  defect: an OPTIONAL whose FILTER rejects every match dropped the whole preset,
  so the two track lookups are now subqueries.*
  *The GB-01 migration made the group and the breath guide optional and reads
  voices through `sstim:composedOfTrack`. The query still requires a version
  and a frequency band, which `PresetShape` does not.*
  - *Next step:* make the BSC-specific patterns in `src/rdf/presets.js`
    optional.
  - *Done when* a modality-neutral preset that satisfies `PresetShape` is listed.
- [x] **GB-11 Duplicate gate targets.** *Closed 2026-10-06: `shacl-vocab` and
  `shacl-exposure` became one `shacl-full`, since neither scope could be
  narrower than the Full semantic closure; `shacl-modules` still adds the shape
  modules.*
  - *Next step:* consolidate `shacl-vocab` and `shacl-exposure`, or give each
    the distinct scope its comment describes.
  - *Done when* no two gate targets run the same command.
- [x] **GB-12 Unversioned routes serve the development line** (found
  2026-10-05; evidence in the review's addendum). Only `/sstim` answered with
  a release.
  - *Decided* in [ADR 0060](../decisions/0060-every-unversioned-iri-resolves-to-a-release.md).
    The mirror, gates and tests are done, and the upstream change is
    [perma-id/w3id.org#6822](https://github.com/perma-id/w3id.org/pull/6822).
    A protected `void.ttl` follow-up is tracked in `TODO.md`.
  - *Done when* every unversioned route answers with a release, measured live.
    *Closed 2026-10-06: measured live after #6822 merged. The `void.ttl`
    download URLs followed the same day: every one now names `latest/`.*
- [x] **GB-13 Four languages cover the vocabulary only** (found 2026-10-05).
  *Closed 2026-10-06 by stating the scope rather than translating: the claim is
  the vocabulary's, and class and property labels stay English until a
  translation can be reviewed natively. The README and the Zenodo description,
  which read as though the whole ontology were translated, now say so, and so
  does the coverage script, whose docstring claimed every module title was
  translated (one of 18 is). `make language-coverage` reports the OWL layer
  without gating it: 21 of 154 current classes, 0 of 266 current properties.*
  - *Next step:* decide whether the OWL layer is English-only by policy and say
    so wherever four languages are advertised, or translate it.
  - *Done when* the advertised claim and the files agree, and
    `make language-coverage` measures the scope the claim covers.

**Phase 1 gate:** OWL reasoning and domain/range lint pass; negative SHACL
fixtures fail for the intended reasons; no public-claim authorization succeeds
with refuting, mismatched, provisional, or uncited evidence; runtime annotation
serialization is valid and private by default.

### Phase 2 — session observations and unwanted experiences

This phase implements the ordinary BSC Lab history use case that motivated the
ADR 0025 review.

> **Status 2026-08-13 — 2.1 and 2.3 are done; 2.2 is half done.**
> The qualified observation pattern, the six response states, the
> unwanted-experience record and the instrument provenance exist in both
> representations: natively in
> [`session.schema.json`](../../static/schemas/session.schema.json), and in RDF
> under [ADR 0048](../decisions/0048-session-events-and-qualified-observations.md)
> (`sstim:ParticipantObservation`, `sstim:UnwantedExperienceObservation`,
> `sstim:ObservationInstrument`, and their controlled schemes). The golden
> fixtures 2.3 asks for exist and are gated by `make session-contract`;
> `make shacl-session-negative` proves the contradiction guards actually reject.
>
> **2.2's privacy profile is native-only, deliberately.** The classification,
> consent basis, visibility, retention, de-identification and withdrawal states
> are required on every bundle and machine-checked by the public-repository lint,
> but no SSTIM terms were minted for them: how consent is represented is
> entangled with [ADR 0031](../decisions/0031-qualified-ecosystem-records.md)'s
> public/private split and deserves its own ADR rather than a side effect of the
> session work. The projection withholds the profile in full and says why.

#### 2.1 Qualified observation pattern

Model a report as a collection event and each answer/experience as a qualified
observation item. The design must support:

- the user's stated session goal without converting it into a clinical target;
- perceived helpfulness on a declared scale, with neutral prompt and confidence
  where collected;
- prompt, question, instrument, language, and version;
- collection time and phase, including during-session reporting;
- zero-or-more unwanted experiences with controlled category plus optional
  text, participant-reported severity, onset/phase, duration/persistence,
  action taken, resolution/ongoing state, and participant-perceived relatedness;
- explicit response states: value supplied, none reported, not asked, declined,
  unknown, and not applicable; and
- legacy scalar properties as documented simple projections where backward
  compatibility warrants them.

The vocabulary should prefer neutral names such as `UnwantedExperienceObservation`
or a controlled observation role. It must not use a bare `sideEffect` predicate
or imply diagnosis, injury, clinical adverse-event classification, or causal
attribution.

#### 2.2 Privacy and provenance profile

- Define private, shared-research, de-identified, synthetic, and public-safe data
  classifications.
- Record reporting role/pseudonym, purpose and consent basis, policy/instrument
  version, collection provenance, visibility, retention policy, withdrawal
  state, and de-identification transform.
- Keep free text out of research exports by default because it can contain
  identifiers.
- Add a public-repository lint that permits only machine-marked synthetic or
  explicitly public-safe session/report fixtures.
- Keep consent decisions and identity data in separate access-controlled named
  graphs from reusable term space and public fixtures.

#### 2.3 Competency questions and fixtures

The model is not accepted until it answers and tests at least:

1. What exact configuration and engine generated this session?
2. What happened, in what order, on which clock, and was execution interrupted?
3. What goal and helpfulness did the user report, with which prompt version?
4. Were unwanted experiences absent, not asked about, declined, or reported?
5. For each reported experience, when did it begin, how severe did the user say
   it was, what action followed, and was it resolved?
6. Can a query return these observations without inferring that the stimulus
   caused them or that they are evidence of efficacy?

Golden synthetic cases must cover: helpful/no unwanted experience; unhelpful
with one experience; multiple experiences; declined/not asked; pre/during/post
reports; follow-up; and an interrupted session.

**`[x]` The cases exist** in
[`src/session/fixtures/goldenSessions.js`](../../src/session/fixtures/goldenSessions.js)
— four bundles covering all eight requirements — and answer competency questions
1, 2, 4, 5 and 6 natively. Question 3 (goal and helpfulness with prompt version)
is answered natively and unanswerable in RDF until the terms exist. Question 6 is
answered structurally rather than by convention: an observation has no path to
`EvidenceClaim` in either the schema or the projection.

**Phase 2 gate:** JSON Schema, RDF/JSON-LD, SHACL, privacy profile, user-facing
wording, and all golden cases agree. A self-report cannot satisfy an
`EvidenceClaim` or public-copy gate by type inference or convenience mapping.

### Phase 3 — HED event profile and optional research bindings

[ADR 0025](../decisions/0025-hed-bids-interoperability-crosswalk.md) governs
this phase.

#### 3.1 HED event-semantic profile

- **Bounded profile complete, 2026-08-30.** Mapping 0.6.0 projects all eleven
  current native event types to pinned HED 8.4.0. Three synthetic bundles cover
  fixed, explicitly segmented and continuously modulated stimuli. Their sidecars
  assemble HED from categorical `event_id` levels and native parameter columns;
  `sstim_event_id` preserves the source occurrence join. `make hed-crosswalk`,
  `make hed-bundle-check` and `make hed-roundtrip` gate exact coverage, HED
  validation, identifiers and declared loss.
- **Open prerequisite for the complete profile.** Measured 2026-08-22: the
  shipped `SessionEventTypeScheme` is system, transport and session-lifecycle
  only, and `sstim:SessionEvent` cannot reference a stimulus, a channel or a
  specification. Stimulus-presentation, participant-response and contextual
  events therefore have nothing native to map from. Close the minimum bridge
  described in [`HED_BIDS_INTEROP.md`](../ecosystem/HED_BIDS_INTEROP.md) under a
  separate ADR before claiming the fuller bridge; do not hold the bounded
  projection hostage to concepts it does not claim to cover.
- Continue to map stable native event types—not ad hoc strings—to a pinned
  released HED schema, and keep HED generated rather than a runtime storage
  dependency.
- Preserve categorical type codes, source occurrence IDs, definition IDs,
  temporal scope, units and mapping version.
- Keep every generated annotation and sidecar under validator gates. Working
  Group review began publicly in August 2026 and included the 2026-08-25 meeting;
  remaining questions are recorded in ADR 0025.
- Do not create a HED library until standard-schema gaps recur across external
  use cases and a partnered design is justified. The meeting explicitly advised
  against an SSTIM HED schema at the present scale.

#### 3.2 Native demonstrator

The three bounded, synthetic, non-personal HED demonstrators are published and
gated. A fuller end-to-end demonstrator should contain:

- the native versioned session bundle and event table;
- SSTIM RDF/JSON-LD for specification, execution, exposure, reports, and
  provenance;
- validated HED annotations; and
- the exact executable patch/configuration with hashes.

A manifest joins artifacts by stable IDs and records standards/application
versions, file hashes, clock/time-base assumptions, generation provenance,
privacy classification, and declared information loss.

#### 3.3 Optional BIDS Behavioral binding

- Emit a complete valid behavioral dataset when a research use case requests
  it—not a bare `events.tsv` presented as BIDS.
- Pin BIDS and HED versions in dataset metadata, include the corresponding
  behavioral data file, document SSTIM-specific columns in JSON sidecars, and
  use pseudonymous subject labels.
- Map reports to the appropriate behavioral or phenotype/assessment structure
  according to study design. Exclude or separately govern free text.
- Pass the BIDS Validator and HED validation, and verify IDs, times, values, and
  declared loss against the native fixture.

#### 3.4 Optional NWB binding

Add NWB only for a partner use case with synchronized neurophysiology,
continuous behavior, or stimulus streams. Use NWB tables/time series and the
supported HED extension; pass NWB Inspector and HED checks. NWB is not an
ordinary-session storage requirement.

**Phase 3 gate:** the bounded native+HED demonstrators are validator-clean and
implement the sidecar design reviewed on 2026-08-25. An 11-event hand-authored
pair was returned by email on 2026-08-28, came back corrected in public on
2026-09-02, and mapping 0.6.0 absorbed the correction. The complete
profile remains partial until the native event bridge and an end-to-end
demonstrator exist. Each optional binding has its own conformance test and never
becomes the round-trip authority.

### Phase 4 — domain depth, quantities, and publication maturity

- Adopt QUDT quantity/unit IRIs for calibrated physical values while retaining
  plain display values where useful. Distinguish commanded, nominal, and
  measured delivery.
- Add new evidence families only where a stable technique, measurable dimension,
  auditable source, and maintained review record exist.
- Expand synthetic examples across visual, vibrotactile, audiovisual,
  accessibility-aware, and device-capability workflows.
- Add competency queries for capability matching, exposure-limit applicability,
  protocol comparison, evidence changes across releases, and observation export.
- Publish truthful per-scheme language coverage and add reviewed translations
  according to actual user-facing priority.
- Continue WIDOCO, w3id, VoID/DCAT, registry, and DOI work only from a validated
  released graph. Registry visibility is not a substitute for semantic review.

## Proposed change sets

| Change set | Contents | Depends on |
|---|---|---|
| A — Contract harness | Runtime golden RDF, per-artifact SHACL, context and namespace parity, negative fixtures | none |
| B — Session v2 | Native schema, event timeline, hashes, RDF projection, corrected docs | A |
| C — Observation/privacy | Qualified reports, helpfulness, unwanted experiences, missingness, consent/data classification | B; privacy review |
| D — Exposure/evidence repair | Domain fixes, role split, bounded assessment propositions, qualified bases/source governance, review provenance | A; [ADR 0027](../decisions/0027-evidence-claim-family-and-public-claim-gate.md) |
| D2 — Public-claim semantics | Atomic propositions/expressions, non-exclusive facets, generic decision record | D; [ADR 0028](../decisions/0028-atomic-claim-propositions-and-public-expressions.md) |
| D3 — BSC publication profile | Versioned policy, applicability/consent rules, trusted input and publisher gate | C for testimonials; D2; [ADR 0029](../decisions/0029-bsc-lab-public-claim-publication-profile.md) |
| E — SKOS/alignment repair | Neural/stimulus frequency split, roles, controlled-value plumbing, mapping provenance | D where evidence links migrate |
| F — Ecosystem/annotation repair | Ecosystem F1–F2 implemented and synthetic F3 repository plumbing staged under ADR 0031; stable term/live namespace routes, an external mutable public store with loader/admission plumbing, access-controlled ledger readiness, real F4 records, and valid OA/private annotation defaults remain open. Current synthetic fixture subjects reserve a `synthetic-*` slug excluded by the live rules and require no fixture-specific registry routes. ADR 0031 resolves the ecosystem publication-policy decision; the separate OA/annotation privacy review remains open. Operational sequence: [Ecosystem Integration, Workstream 5](../ecosystem/ECOSYSTEM_INTEGRATION.md#workstream-5--stakeholder-ecosystem-rdf-module-adr-0024-implementation) | A; external-store and private-ledger readiness for ecosystem F4; privacy review for annotation surfaces |
| G — HED profile | Native event mapping, validator, synthetic demonstrator | B, C, D |
| H — BIDS binding | Complete optional Behavioral dataset and adapter tests | G |
| I — NWB binding | Optional synchronized neurophysiology/behavior adapter | G; external use case |

Each semantic change set needs its own migration notes and explicit approval to
edit the protected ontology, vocabulary, shapes, context, alignment, or instance
files. This plan itself does not authorize those source changes.

## Next-release acceptance criteria

The next release is ready only when:

- all live modules have consistent release metadata and a valid whole-set
  snapshot/version IRI;
- Turtle parses, HermiT (with the documented closure) is consistent, and every
  applicable SHACL target conforms;
- runtime-produced graphs, not only curated fixtures, pass conformance tests;
- JSON-LD compact/expand round trips preserve graph meaning and datatypes;
- domain/range lint and negative/mutation fixtures pass;
- every evidence-based public claim has applicable, supporting, current,
  provenance-complete evidence;
- observations, evidence assessments, safety applicability, and hypotheses are
  distinct and cannot authorize one another accidentally;
- all public session/report fixtures are machine-marked synthetic/public-safe;
- the session specification's stated reproducibility level is supported by the
  actual parameters, versions, and hashes it records;
- language-coverage claims match measured scheme coverage; and
- changelog, ADRs, documentation, context, VoID counts, exports, tag, DOI, and
  snapshot describe the same model.

## Deliberate boundaries

SSTIM should not grow into disease, diagnosis, prescription, treatment,
unqualified adverse-event causality, detailed neuroanatomy, device-vendor
catalogs, or an unreviewed encyclopedia of effects. It should remain a precise
interoperability layer for stimulus specification, execution, exposure,
qualified observation, evidence assessment, and conservative safety metadata.
