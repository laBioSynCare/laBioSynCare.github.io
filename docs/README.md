# docs — SSTIM Reference Documents

Narrative and technical specifications. The ontology's machine-readable form
lives in [`../static/ontology/`](../static/ontology/); this directory holds the
prose that justifies and explains it.

Each technical document is **as-built** (describes shipped code) or **target**
(a design the code is growing toward), stated in its own opening banner. When
the two disagree, the code and the as-built docs win.

## Start here if you want to use SSTIM

- [**Web manual**](https://w3c-cg.github.io/sstim/manual/): task-based guides for the Workbench, ontology, Python, JavaScript, MCP and repository, plus a directory of public registries. In this repo: the [manual index](manual/README.md) and the [MCP cookbook](manual/MCP_COOKBOOK.md), eight tasks to give an AI assistant.
- [`ADOPTING_SSTIM.md`](ADOPTING_SSTIM.md): the on-ramp for someone outside
  this project: choose a profile, fetch it pinned to a release, copy a starter
  file, change the namespace, validate. Runnable without a checkout, and it
  names what SSTIM does not do yet. The starter files it points at live in
  [`../examples/`](../examples/) and are gated by `make examples-check`.
- [`../packages/sstim/`](../packages/sstim/), the `sstim` Python client:
  `sstim validate my.ttl --profile core`. Resolves a profile closure from the
  manifest, checksum-verifies what it fetches, and runs the two checks SHACL
  cannot (containment and namespace discipline). Published on PyPI as
  [`sstim`](https://pypi.org/project/sstim/); gated by `make sstim-package`.
- [`../packages/sstim-js/`](../packages/sstim-js/), the same API in
  JavaScript, gated by `make test` and published as
  [`@sstim/core`](https://www.npmjs.com/package/@sstim/core). `PARTIAL` on the
  Full profile, because `rdf-validate-shacl` cannot evaluate `sh:sparql`.
- [`../packages/README.md`](../packages/README.md): what each published
  package is, its release history, how to check what a registry really serves,
  and the release procedure.

For AI assistants and programs that look terms up:

- [`../packages/sstim-mcp/`](../packages/sstim-mcp/), the `@sstim/mcp` server:
  ten tools run locally over stdio, for term lookup, Turtle validation, release
  comparison and reviewed proposals. Published on npm.
- [`../services/sstim-mcp-remote/`](../services/sstim-mcp-remote/): the hosted,
  read-only endpoint `https://sstim-mcp.netlify.app/mcp`, with nothing to
  install. It has the four term and feedback tools and a search of the
  directory of the field.
- [`../plugins/`](../plugins/README.md): the four agent plugin folders (ChatGPT,
  Claude, Claude Code, portable Agent Plugins), what each runs, and where each
  is distributed.
- [`technical/CONCEPT_REFERENCE_API.md`](technical/CONCEPT_REFERENCE_API.md):
  the static JSON reference behind all of them, one version per release,
  generated from the frozen ontology modules.

## `concept/` — what the domain is and what we claim

- [`SENSORY_STIMULATION.md`](concept/SENSORY_STIMULATION.md) — defines the term
  and grounds the first ontology classes.
- [`SCOPE.md`](concept/SCOPE.md) — what SSTIM Workbench claims and does not. Load-bearing
  for every user-facing string; see `CLAUDE.md` §3.5.
- [`NON_SCOPE.md`](concept/NON_SCOPE.md) — what is out of scope for the project
  and the W3C Community Group.
- [`EVIDENCE_FRAMEWORK.md`](concept/EVIDENCE_FRAMEWORK.md) — the six-tier
  evidence system.
- [`FACILITATING_DEDICATION.md`](concept/FACILITATING_DEDICATION.md) — the
  primary validated use case.
- [`REFERENCE_VISION.md`](concept/REFERENCE_VISION.md) — **adopted project-level public vision**: an open, evolving reference useful to humans, AI systems, research and technology, with provenance, disagreement, referential continuity and meaningful external utility. This is not a ratified Community Group charter or new semantic contract.
- [`EVOLVING_REFERENCE_DIRECTION_PROPOSAL.md`](concept/EVOLVING_REFERENCE_DIRECTION_PROPOSAL.md) — originating **proposal**; its specific architecture, domain-applicability and implementation decisions remain candidates for normal review, not automatically adopted by the public vision.
- [`SSTIM_LLM_COMPLEMENTARITY.md`](concept/SSTIM_LLM_COMPLEMENTARITY.md) — how
  symbolic SSTIM and LLMs complement each other, and the recommended public
  wording for saying so without overclaiming.

## `technical/` — specifications

**As-built.** [`PATCH_STUDIO.md`](technical/PATCH_STUDIO.md) (the live authoring
model, `patch-studio-model-3`, with model-1 and model-2 import) · [`SENSORY_FIELD.md`](technical/SENSORY_FIELD.md)
(legacy Field contracts, adapters, starters, and `/field/*` redirects) ·
[`PHOTOSENSITIVITY_SAFETY.md`](technical/PHOTOSENSITIVITY_SAFETY.md) (advisory,
policy, flash-rate cap) · [`PWA_SERVICE_WORKER.md`](technical/PWA_SERVICE_WORKER.md)
(caching, the three traps, compliance matrix) ·
[`SESSION_PACKAGE.md`](technical/SESSION_PACKAGE.md) (a patch as a portable
scientific object) · [`PRIVATE_SYNC.md`](technical/PRIVATE_SYNC.md)
(`bsc-lab-private-sync-1`) · [`PORTABLE_DEPLOYMENT.md`](technical/PORTABLE_DEPLOYMENT.md)
(deployment, migration, and the remaining gaps) ·
[`PUBLIC_ENTRANCE.md`](technical/PUBLIC_ENTRANCE.md) (the landing IA, shipped
2026-07-18) · [`KNOWLEDGE_BROWSER_UX.md`](technical/KNOWLEDGE_BROWSER_UX.md)
(browser UX and its backlog).

**Contracts.** [`PRESET_FORMAT.md`](technical/PRESET_FORMAT.md) — the preset
**catalog JSON** shared with BioSynCare, distinct from the Patch Studio model
above. No JSON Schema exists for it.
[`SESSION_MODEL.md`](technical/SESSION_MODEL.md) — preset vs. session instance.
It explains the session contract, which is
[`session.schema.json`](../static/schemas/session.schema.json)
([ADR 0048](decisions/0048-session-events-and-qualified-observations.md),
`make session-contract`). SSTIM's own preset contract, engine-neutral and
separate from the catalog format, is
[`preset.schema.json`](../static/schemas/preset.schema.json)
([ADR 0051](decisions/0051-sstim-preset-contract.md), `make preset-contract`).

**Target.** [`AUDIO_ENGINE_ARCHITECTURE.md`](technical/AUDIO_ENGINE_ARCHITECTURE.md)
(three-clock model, scheduler, orchestrator; as-built engines in
[`../src/engines/README.md`](../src/engines/README.md)) and
[`VISUAL_ENGINE_ARCHITECTURE.md`](technical/VISUAL_ENGINE_ARCHITECTURE.md)
(PixiJS v8 design; as-built visuals in `PATCH_STUDIO.md` §5).
[`PATCH_STUDIO_FIELD_INTEGRATION.md`](technical/PATCH_STUDIO_FIELD_INTEGRATION.md)
tracks the partially implemented Sensory Field cutover: ordinary first-class
colour-field and spatial visual tracks, starters, compatibility routes, and the
shared visual projection stage are in place; runtime extraction, unified
exposure validation, final acceptance gates, and legacy retirement remain.
[`EQUIPMENT_CHECK.md`](technical/EQUIPMENT_CHECK.md) designs a check of what the
delivery chain can reproduce, asserted as `sstim-ex:DeviceCapability`; it is not
implemented.
[`AGENT_AUTOMATION_BOUNDARY.md`](technical/AGENT_AUTOMATION_BOUNDARY.md) records
what a conversational agent-automation layer would have to respect if one were
ever added — nothing in it is built or on the roadmap.
[`AI_CONTRIBUTION_IN_RDF_PLAN.md`](technical/AI_CONTRIBUTION_IN_RDF_PLAN.md) is
deferred work, to be authorized separately, that would put feedback invitations
in RDF headers and annotation metadata.

**Defensive publications — do not modify** after first commit (`CLAUDE.md` §3.4):
[`BREATHING_MODEL.md`](technical/BREATHING_MODEL.md),
[`SYMMETRY_SYSTEM.md`](technical/SYMMETRY_SYSTEM.md),
[`MARTIGLI_BINAURAL.md`](technical/MARTIGLI_BINAURAL.md).

## `decisions/` — architecture decision records

Lightweight ADRs (Context, Decision, Alternatives, Consequences) capturing
non-obvious choices. **[`decisions/README.md`](decisions/README.md) holds the
index** — it is not duplicated here, because the copy that was went stale at
ADR 0011 while the series continued to grow.

[`DELIVERED.md`](DELIVERED.md) is an archive of completed `TODO.md` items —
history, not tasks. Nothing reads it during work.

## `ontology/` — plans and reviews

[`ontology/CURRENT_STATE.md`](ontology/CURRENT_STATE.md) is the maintained
current-state and next-steps summary, and
[`ontology/SSTIM_DIRECTIONS.md`](ontology/SSTIM_DIRECTIONS.md) records where the
model is going and why — waveforms, panning and modulation, protocol
namespacing, and coverage of all known senses. [`ontology/README.md`](ontology/README.md)
indexes the module architecture, improvement and publication plans, registry
submissions, and the dated audits.
Ontology design itself is documented at
[`../static/ontology/README.md`](../static/ontology/README.md).
[`ontology/MIGRATING_TO_0.19.0.md`](ontology/MIGRATING_TO_0.19.0.md) tells
adopters what to change for 0.19.0, with a generated table of every term it
deprecates and what replaces each.

## `gallery/` — selected captures

[`gallery/README.md`](gallery/README.md) collects original captures of the BSC Lab
instruments and authored patches. Images stay beside their captions in the
gallery rather than entering the PWA's precached `static/` asset set.

## `brand/` — the isotype, and how it was derived

[`brand/README.md`](brand/README.md) holds the historical BSC Lab isotype exploration: the
parent mark measured off its artwork, the generator that builds every candidate
from those constants, a WCAG audit of the BSC colour system, and a link to the
full development history. The adopted mark (`marks/merge-d.svg`) is the source
of `static/favicon.svg` and `static/icons/`.

## `ecosystem/` — IP, governance, outreach

- [`IMPLEMENTATION_CANDIDATE_CHECK.md`](ecosystem/IMPLEMENTATION_CANDIDATE_CHECK.md): validating an implementation candidate with explicit context and supplemental identity checks (`sstim` 0.4.0), and showing that a tool works with SSTIM descriptions.
- [SSTIM discoverability and adoption plan](ecosystem/DISCOVERABILITY_PLAN.md) covers package listings, runnable workflows, the Workbench manual and publication checks.
- [`IMPLEMENTATION_PUBLICATION.md`](ecosystem/IMPLEMENTATION_PUBLICATION.md): the one procedure for publishing any implementation record, the batch rule that keeps the catalog neutral, and the register of owner reviews.
- [`PRODUCT_PROFILES.md`](ecosystem/PRODUCT_PROFILES.md): the profile page each implementation record gets, how to add the owner's quoted layer, re-recording the AI answers, and what works end to end from product information to AI retrieval (ADR 0075).
- [`MCP_DISTRIBUTION.md`](ecosystem/MCP_DISTRIBUTION.md): every channel the MCP server reaches users through (npm, the official MCP Registry, the hosted endpoint, the ChatGPT and Claude plugin directories, community directories) with its state; attribution and verification.
- [`AGENT_PLUGINS_AND_CONTRIBUTIONS.md`](ecosystem/AGENT_PLUGINS_AND_CONTRIBUTIONS.md): the plugin packages and the operator-gated GitHub proposal workflow.
- [`MCP_TOOL_IDEAS.md`](ecosystem/MCP_TOOL_IDEAS.md): ideas for further MCP tools, starting with one that returns a Graph Navigator proposal link, and the boundaries any new tool has to respect.
- [`OPENAI_PLUGIN_SUBMISSION.md`](ecosystem/OPENAI_PLUGIN_SUBMISSION.md) and [`ANTHROPIC_PLUGIN_SUBMISSION.md`](ecosystem/ANTHROPIC_PLUGIN_SUBMISSION.md): what each plugin directory holds, how it was submitted, and its review state.
- [`SSTIM_MCP_PRIVACY.md`](ecosystem/SSTIM_MCP_PRIVACY.md) and [`SSTIM_MCP_TERMS.md`](ecosystem/SSTIM_MCP_TERMS.md): the privacy notice and terms that the hosted endpoint and the plugin listings link to.
- [`ECOSYSTEM_INTEGRATION.md`](ecosystem/ECOSYSTEM_INTEGRATION.md) — **living
  tracker** across the five workstreams. Start here for outreach and positioning.
- [`AI_INTEROPERABILITY_AND_EVALUATION_PROPOSAL.md`](ecosystem/AI_INTEROPERABILITY_AND_EVALUATION_PROPOSAL.md) — **candidate, not adopted** AI-oriented interoperability demonstration, independently graded with/without-SSTIM evaluation, optional read-only agent tools, and independent-adoption gates. Complements the standing ontology directions and adoption plan without altering either.
- [`ADOPTION.md`](ecosystem/ADOPTION.md): the **supply side** of that tracker,
  what has to exist before an outside party can adopt SSTIM, what counts as
  having adopted it (citation, identifiers in use, tooling and data are four
  different things), the
  segment map with the unit of adoption per segment, and the measurement with
  its named instruments. Who to contact stays in `OUTREACH_TARGETS.md`.
- [`USAGE_SIGNALS.md`](ecosystem/USAGE_SIGNALS.md): dated readings of every
  public instrument that can see SSTIM being fetched, installed, studied or
  joined (Zenodo, PyPI, npm, jsDelivr, GitHub, the W3C participation API, code
  search), the third parties already using SSTIM as material, and what the
  instruments cannot see.
- [`SSTIM_PRESENCE.md`](ecosystem/SSTIM_PRESENCE.md) and
  [`WORKBENCH_PRESENCE.md`](ecosystem/WORKBENCH_PRESENCE.md): every known place
  where SSTIM, and separately SSTIM Workbench, is published, listed, used or
  mentioned, each with the date and instrument of its last check, plus what was
  checked and found absent, what no instrument can see, and how to repeat the
  sweep. They index the records above rather than replace them.
- [`ADOPTION_SNAPSHOT.md`](ecosystem/ADOPTION_SNAPSHOT.md): the weekly,
  read-only adoption report (`make adoption-snapshot`): discovery, use and
  independent adoption for the last complete UTC week, kept apart, with every
  source's definition and limits. Its inputs are in
  [`adoption-sources.json`](ecosystem/adoption-sources.json).
- [`W3C_REPOSITORY_MIGRATION.md`](ecosystem/W3C_REPOSITORY_MIGRATION.md) —
  **executed 2026-08-23; still not production-cutover authorization.** Decision
  analysis, gates and checkpointed plan for moving the complete repository and
  parallel publication site to `w3c-cg/sstim`, while preserving identifiers,
  histories, licensing provenance, immutable releases, production W3ID routing,
  and the existing Pages deployment. Its acceptance matrix now carries measured
  results.
- [`W3C_REPOSITORY_MIGRATION_REPORT.md`](ecosystem/W3C_REPOSITORY_MIGRATION_REPORT.md) —
  the dated implementation and acceptance record: preserved-history evidence
  from a fresh clone, live `/sstim/` results, the post-deployment failure
  ledger, the applied ref protection, and the remaining steps before any W3ID
  cutover.
- [`OUTREACH_TARGETS.md`](ecosystem/OUTREACH_TARGETS.md) — prospective labs, orgs,
  standards bodies and events, with the ask per target, the 90-day sequence, KPIs,
  and a consent-governed log
  ([ADR 0024](decisions/0024-stakeholder-ecosystem-modeling.md)).
- [`INTERVIEW_TARGETS.md`](ecosystem/INTERVIEW_TARGETS.md) — who to interview and
  why, scored on two axes (ontology gap, scientific/strategic), with the measured
  modality-coverage baseline that ranks them and the Track A / Track B boundary
  that keeps SSTIM contribution separate from BioSynCare product discovery.
- [`INTERVIEW_PROTOCOL.md`](ecosystem/INTERVIEW_PROTOCOL.md) — the five separate
  consents, the relationship types, review-before-publication, and withdrawal
  handling, written against the controlled values in `sstim-ecosystem.ttl`
  ([ADR 0024](decisions/0024-stakeholder-ecosystem-modeling.md),
  [ADR 0031](decisions/0031-qualified-ecosystem-records.md)).
- [`ECOSYSTEM_OPERATIONS.md`](ecosystem/ECOSYSTEM_OPERATIONS.md) — running the
  consent-gated publication pipeline.
- [`PATCH_STUDIO_CONFORMANCE_AND_NEUTRALITY.md`](ecosystem/PATCH_STUDIO_CONFORMANCE_AND_NEUTRALITY.md)
  — separates public SSTIM conformance from optional, version-pinned BSC catalog
  compatibility and gives the coalition decision gates.
- [`HED_BIDS_INTEROP.md`](ecosystem/HED_BIDS_INTEROP.md) — SSTIM ↔ HED event
  profile and optional BIDS/NWB bindings
  ([ADR 0025](decisions/0025-hed-bids-interoperability-crosswalk.md)).
- [`IP_STRATEGY.md`](ecosystem/IP_STRATEGY.md) and
  [`DEFENSIVE_PUBLICATIONS.md`](ecosystem/DEFENSIVE_PUBLICATIONS.md) —
  publication-first over patents, plus the filing tracker.
- [`w3id/README.md`](ecosystem/w3id/README.md) — how the persistent-namespace
  targets are generated and guarded; the route contract itself is in
  [`w3id/sstim/README.md`](ecosystem/w3id/sstim/README.md).
- W3C Community Group — **launched, charter not yet ratified**.
  [`CHARTER.md`](../CHARTER.md) is the live instrument and owns the
  status-discipline wording;
  [`W3C_COMMUNITY_GROUP_PROPOSAL.md`](ecosystem/W3C_COMMUNITY_GROUP_PROPOSAL.md)
  is the submitted proposal, kept as a record and not updated.
  First deliverable draft:
  [`USE_CASES_AND_REQUIREMENTS.md`](ecosystem/USE_CASES_AND_REQUIREMENTS.md) —
  14 use cases derived from encoded Turtle rather than invented, each linked to
  its instance file and competency query, with 16 requirements and the open
  questions where an outside answer would change the vocabulary.
  Outreach: [`INVITATION_TEMPLATE.md`](ecosystem/INVITATION_TEMPLATE.md),
  [`CONSORTIUM_INVITATION.md`](ecosystem/CONSORTIUM_INVITATION.md).
  People: [`ADVISORY_BOARD.md`](ecosystem/ADVISORY_BOARD.md) (**the source of
  truth for advisory consent state**), [`PARTNERS.md`](ecosystem/PARTNERS.md).

## Alongside the code

[`../src/README.md`](../src/README.md) (architecture) ·
[`../src/engines/README.md`](../src/engines/README.md) (the four audio engines) ·
[`../src/rdf/README.md`](../src/rdf/README.md) ·
[`../src/ui/README.md`](../src/ui/README.md) ·
[`../src/core/README.md`](../src/core/README.md) (planned).

`docs/credentials/` and `docs/funding/` are gitignored working directories and
are not part of the published documentation.
