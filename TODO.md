# TODO

> **For AI agents:** This file tracks all open work at task granularity.
> Read `ROADMAP.md` first for strategic context and phase-gating rules.
> The symbol key is below. Update this file in the same commit that
> completes or starts a task. Do not modify tasks marked `[x]` — they
> are historical record. Do not add tasks to "Not yet" phases without
> explicit instruction from Renato.
>
> **Current phase: Phase 1 public foundation.** Phase 0 is complete. Focus is on
> hardening the published ontology and the knowledge browser, which is deployed
> and well past scaffold stage.
>
> Several Phase-2 artifacts shipped ahead of schedule: the Patch Studio, four
> selectable audio engines, the Sensory Field, the PWA layer and the session
> recorder (`src/session/`). What remains deferred is not "the stimulation
> player" as a whole but two specific pieces: the `core/` orchestration layer
> (three-clock scheduler, `StimulationOrchestrator`), and a player that takes a
> **catalogue preset** and plays it, which would also be the first caller of the
> recorder. See `ROADMAP.md` for per-item status and
> [`docs/technical/PORTABLE_DEPLOYMENT.md`](docs/technical/PORTABLE_DEPLOYMENT.md)
> for the deployment and portability baseline.

---

**Completed items are archived**, not kept here: see
[`docs/DELIVERED.md`](docs/DELIVERED.md). This file tracks what is left to do,
and stays readable by not also being a record of what is finished.

## Symbol Key

```
[x]  Complete
[~]  In progress
[ ]  Not started
[!]  Blocked — see note
[?]  Decision pending — see note
[–]  Abandoned or superseded — kept with the reason, so it is not re-proposed
```

Phase tags:
- `P0` Bootstrap (complete)
- `P1` Public Foundation (May–Jul 2026)
- `P2` Stimulation Platform (Jul–Nov 2026)
- `P3` Evidence Infrastructure (Nov 2026–Apr 2027)

---


**Who owns what.** Four documents carry forward-looking work, and they do not
overlap: this one for operational tasks, [`ROADMAP.md`](ROADMAP.md) for strategy and phase
sequencing, [`docs/ontology/IMPROVEMENT_PLAN.md`](docs/ontology/IMPROVEMENT_PLAN.md)
for the audit-driven ontology sequence and its release gates, and
[`docs/ontology/SSTIM_DIRECTIONS.md`](docs/ontology/SSTIM_DIRECTIONS.md) for where
the model is going. What exists *now* is
[`docs/ontology/CURRENT_STATE.md`](docs/ontology/CURRENT_STATE.md). A fact
stated in one of them is not restated in another.

---

## Future machine-readable AI contribution invitations (deferred)

- [ ] **After separate design review, add explicit, machine-discoverable
      invitations for human and AI feedback to appropriate SSTIM RDF headers
      and annotation metadata, without modifying any existing frozen releases.**
      Follow [`AI_CONTRIBUTION_IN_RDF_PLAN.md`](docs/technical/AI_CONTRIBUTION_IN_RDF_PLAN.md)
      for semantics, ontology-file authorization, provenance, validation, and
      consent/review constraints. The public /agents/ and /contribute/ guidance
      and llms.txt discovery are distinct as-built work and **do not mean RDF
      annotations carry those invitations today**. No RDF files are to be
      changed for this item without a future explicit scoped instruction.

---

## Current Focus (update when focus shifts)

**Set 2026-12-20.** Work through the [review of 2026-12-20](#review-of-2026-12-20)
first, its urgent items in order. The tasks of the
[documentation review](#documentation-review-of-2026-12-22) come after them, except
its first, a decision to take before any trademark is filed. The sequence below, set 2026-09-20, still stands; the review's
outreach item points back at it.

Phase 0 is complete; the repository is in Phase 1 with substantial Phase-2 work
already shipped. Release facts are derived from
[`void.ttl`](static/ontology/void.ttl) and
[`manifest.json`](static/ontology/manifest.json); what each release changed is in
[`CHANGELOG.md`](CHANGELOG.md). Cite the concept DOI
`10.5281/zenodo.21286974` across releases.

**Immediate, set 2026-09-20.** The sequence is
[`ADOPTION.md`](docs/ecosystem/ADOPTION.md) §6, whose supply side is now built:
the adopter on-ramp, the starter set and both clients shipped in September. What
is left is repair, then recruiting, in that order.

1. ~~**Repair the two broken registry records**~~ (§2 Registries) **done on our
   side 2026-09-20.** The LOV follow-up went to the curators by email, the only
   channel their site still exposes, after the one metadata gap here was
   closed, and 0.18.0 (2026-09-23) put the fix on the served namespace. **LOV
   listed SSTIM on 2026-09-28** and corrected the record on 2026-09-29. Archivo cannot
   be repaired from outside at all, `/add` short-circuits for an indexed
   ontology, and its site has not served the record since 2026-12-12 (§2). Re-read
   it once the site is back rather than re-sending anything.
2. **Send the outreach that is already written** (§7), which is now the next
   action rather than the one after it. On 2026-12-23 seven of the eleven target
   rows read `not-contacted`. The one engaged target, HED, produced three
   maintainer replies inside 48 hours, a meeting and a merged upstream fix, so
   the artifacts are not what is blocking.
3. **The tool exporter** that would make adoption a side effect of work somebody
   was already doing (§7) stays gated on an engaged lab naming the tool. Picking
   one first is a guess with a large build attached. Its tool-neutral half was
   not a guess and shipped 2026-09-27: a session builder in both clients (ADR
   0058) and three tested examples in `examples/tools/`, with the candidate
   tools ranked in [`ADOPTION.md`](docs/ecosystem/ADOPTION.md) §3 D.

Waiting on someone else, with nothing to do here: the outside entries under
presence follow-ups (§7), any response to the follow-up on
closed OLS4 PR #1351 and the ShowVoc enquiry (§3),
[native label review](https://github.com/laBioSynCare/laBioSynCare.github.io/issues/15) (§3)
and [product-claim review before launch](https://github.com/laBioSynCare/laBioSynCare.github.io/issues/14).

**Standing state.** The modular ontology architecture shipped, with namespace
catalogues, profile and schema routes, conformance contracts for Core, Core Plus,
and Full, and a separate Kernel discovery contract (ADR 0045); the registry
rules are merged and verified against the deployment. The
external live-only ecosystem store, loader, and private admission ledger are
operational, and the live aggregate carries the W3C CG and Æterni Anima records,
so persistent identifiers may be promoted in human-facing discovery. The unified
Graph navigator exposes the interlinked versioned catalog, live ecosystem, and
SSTIM terms. The public entrance shipped 2026-07-18 (four doors on `/`, browser
at `/graph`). Public BSC Lab data remains separate from the private
BioSynCare/BSC catalog.

**Ahead of schedule, from Phase 2.** The **Patch Studio** (real-time audiovisual
designer, four selectable audio engines, six audio voice types plus universal
tremolo, and 14 visual track types composed through one shared presentation
stage) now contains the **Sensory Field** starter family; `/field/*` remains only
as redirect compatibility for old bookmarks. Field-derived colour, depth, tree,
abstraction, and landscape tracks use the canonical patch model; pure adapters
offer non-destructive conversion with complete reports shown in Studio and
review acknowledgement when needed. Disabled sources remain inactive tracks,
and Add appends live with explicit keep/apply-stage choices. The legacy Field
implementation and its per-configuration `ExposureProfile` exporter remain in
source during the deprecation window. Canonical delivery sits behind the
photosensitivity safety layer. See
[`PATCH_STUDIO.md`](docs/technical/PATCH_STUDIO.md),
[`SENSORY_FIELD.md`](docs/technical/SENSORY_FIELD.md), and
[`PHOTOSENSITIVITY_SAFETY.md`](docs/technical/PHOTOSENSITIVITY_SAFETY.md).

**Integration status 2026-08-08.** First-class colour-field and spatial visual
tracks, the shared composition stage, Field starters, report-producing adapters,
recursive projection-loss accounting, `/field/*` history-replacing redirects, and the
removal of Field from global navigation are shipped. Inactive-source retention,
in-place Add/playback behavior, report
acknowledgement, explicit stage choice, vector spatial blend/topology, and static
versus dynamic SIRDS cadence are also shipped. Runtime/controller extraction,
exact trajectory/clamp fidelity and lifecycle proof, unified delivered-state
exposure export with producer-adjacent SHACL, the
full acceptance matrix, and legacy deprecation/removal remain open; see
[`PATCH_STUDIO_FIELD_INTEGRATION.md`](docs/technical/PATCH_STUDIO_FIELD_INTEGRATION.md)
and [ADR 0046](docs/decisions/0046-one-studio-two-authoring-modes.md). Headset/VR
and independent per-eye flicker remain future work.

**Still Phase 2, not to be built during Phase 1:** the `core/` orchestration
layer and the GPU visual/haptic engines. Phase 3 infrastructure likewise waits.

---

## Review of 2026-12-20

A whole-repository review on 2026-12-20, at `8abb8d0`. What it ran passed:
`npm test` (1,372 Vitest tests), `make check` (no errors, no warnings),
`make validate` (recorded in `.validation.log`), the hosted adapter's 28
checks, and every CI workflow for that commit on both repositories, whose
`main` matched the local one. Not run: `make migrate-test`,
`make session-conformance` and the browser checks. The invariants of `CLAUDE.md` §3 held where they were checked: no Svelte 4
syntax, no imported worklet, no wall clock in audio-visual timing, the service
worker's three constraints intact, and the live Firestore ruleset identical to
`firestore.rules`.

What it found is below, in the order to do it. Where an item already exists in
this file, the entry here points at it and restates nothing. Work these with
care, one at a time.

### Urgent

- [~] **Vite 6.4.6: a critical dev-server advisory** `P2`
      *GHSA-p4f5-76q4-ffq7. Updated on 2026-12-24 from 6.4.5, with `semver` 7.8.5
      to 7.8.6 and `flake.nix`'s `npmDepsHash`; recorded in `SECURITY.md`
      "Dependency advisories". `npm audit` lists neither, and the Nix package
      builds on macOS and in CI: "Lint and Build" passed on both repositories
      for `9e3f935` on 2026-12-24, and Dependabot lists no critical alert. Left:
      `npm ci` in every other checkout, because `npm install` can leave the old
      version in place (read `node_modules/vite/package.json`). Then this item
      is done. Ours.*

- [ ] **SNOMED usage declaration for 2027, between 1 and 15 January 2027**
      *Steps and instrument: §2, the SNOMED item. Renato, with his
      own MLDS sign-in.*

- [ ] **One funding deadline, 2027-01-03**, tracked in the private
      `docs/funding/` folder, not here. *Renato.*

- [ ] **The two legal P0 items in §2**: the contributor agreement with
      Riccardo Berti, and the EUIPO filing for "BioSynCare", which §2 marks
      "Priority: do this". *Any outside due diligence on BioSynCare asks for
      both first. Renato.*

### Need to do

- [ ] **Release `@sstim/mcp` with the feedback-draft fix, then move the hosted
      adapter's pin** `P2`
      *Measured 2026-12-20 by diffing `npm pack @sstim/mcp@0.4.2` against
      `packages/sstim-mcp/`: only `client.mjs` differs, by the one line of
      `7ed84bb` (2026-12-10) that keeps `release` in feedback drafts, while
      `package.json` still names `@sstim/mcp@0.4.2`. `@sstim/core@0.3.2` matches
      its source; the PyPI client's version equals `packages/sstim`'s, though
      its files were not diffed. Bump the version, and ship the stdio
      directory search planned in §7 (Product profiles) in the same release;
      it ends with Renato's 2FA `npm stage approve`. Then move
      `services/sstim-mcp-remote/package.json` off `@sstim/mcp@0.3.1` and drop
      the adapter's local copy of the fix in `netlify/functions/mcp.mjs`,
      following the adapter README's update steps. Instrument: the tarball
      diff is empty, and the live smoke passes after the pin moves.*

- [ ] **Firebase 13.5: the fix `SECURITY.md` waited for has shipped** `P2`
      *Four high `@grpc/grpc-js` entries in `npm audit` come from Firebase
      12.19.0 (`SECURITY.md`, "Dependency advisories"). Firebase 13.5.0
      (2026-12-09) depends on `@firebase/firestore` 4.21.0, which depends on
      `@grpc/grpc-js ~1.14.7` (`npm view`, 2026-12-20); 13.5.1 is the latest.
      This is a major bump from 12.19.0: read the release notes for
      `firebase/app` and `firebase/firestore`, run `make test`,
      `make firestore-rules-test` and `make migrate-test`, save and sync a
      patch on a preview build, refresh `npmDepsHash`, then update
      `SECURITY.md` and §11's monthly audit line. Instrument: `npm audit` lists no `@grpc/grpc-js` entry. Ours.*

- [x] **A gate: committed records must conform to the latest release's shapes
      too** `P2`
      *Done 2026-12-31: `make shacl-instances-released`, part of `make validate`,
      checks every committed record against the newest frozen release: its Full
      shapes, and that every SSTIM term the record uses exists there. A record
      that needs an unreleased change is listed in
      `scripts/instances-against-release.py` with the words of its CHANGELOG
      entry, and an exception no longer needed fails. Against 0.21.0 it reports
      `implementation/ttm-music` and nothing else; against 0.22.0 it passes with
      no exceptions.*

- [?] **Give the phases new dates, or none** `P2`
      *What is left of "Correct the status lines this review found out of
      date"; the other lines it named were corrected in the documentation
      review below. This file's phase tags (P1 May to Jul 2026, P2 Jul to Nov
      2026) have passed with both phases open, and `ROADMAP.md` still reads
      "Current phase (2026-10-28)". Next step: Renato gives the new dates, or
      says to keep only the order of the phases; the edit is ours. Instrument:
      no phase still open in either file ends before the day it is read.*

- [ ] **Decide draft pull request w3c-cg/sstim#24, and issue #23** `P2`
      *#24 (documentation only, open since 2026-12-15, checks green): merge or
      close. If it is merged on GitHub, run `make pull` before the next local
      commit (`CLAUDE.md` §3.7). #23 (the Awesome Copilot candidate): the
      approval is recorded in `e7a3943`, and the catalog has listed 0.2.1
      since 2026-12-14, so its work is done. `plugins/README.md` still names
      it as the place to record each tested update: keep it open for that, or
      close it and change that line. Renato.*

- [ ] **Decide ADR 0028 and ADR 0029, Proposed since 2026-07-13** `P2`
      *Exact expression-level authorization of public claims, and the BSC Lab
      publication profile. `docs/ontology/CURRENT_STATE.md` says the C0 to C5
      check "does not authorize copy", so the
      [product-claim review before launch](https://github.com/laBioSynCare/laBioSynCare.github.io/issues/14)
      has nothing to authorize copy with until one of them is accepted or
      replaced. Also still Proposed: ADR 0030 (2026-07-14) and ADR 0072
      (2026-12-02). Renato.*

### Should do

- [ ] **Put the outreach before further listings** `P1`
      *The item is §7, "Send the outreach that is already written"; this adds
      the measurements of 2026-12-20. `docs/ecosystem/USAGE_SIGNALS.md`
      (reading of 2026-11-28): no outside adoption, and the Community Group
      has had four participants since 2026-06-17. `OUTREACH_TARGETS.md`: 7 of
      10 rows read `not-contacted`. Of the 120 commits since 2026-11-20, 59
      name a listing, registry, directory, plugin or MCP distribution in their
      subject. The hosted endpoint's `/usage`, "probable people" view: 49 tool
      calls in the 30 days to 2026-12-20, some of them our own sessions.
      Proposal for Renato to decide: no new listings for a month unless a
      maintainer asks for one, and one written message sent a week, starting
      with the first ecosystem batch (§7, Immediate) and the
      independent-implementation drafts in
      `~/sstim-drafts/2026-12-17-first-independent-record/`. Instrument: rows
      in `OUTREACH_TARGETS.md` leave `not-contacted`. Renato sends; drafting
      is ours.*

- [ ] **Update `flake.lock`** `P2`
      *The shell's pySHACL is 0.26.0; PyPI's latest is 0.40.2 (2026-10-28).
      `flake.lock` last changed on 2026-06-01. Run `nix flake update`, then
      `make validate`; a shell build that dies in a dependency's own tests is
      worth one retry before it is read as a failure. Satisfies §11's monthly
      pySHACL check. Ours.*

- [x] **Literal SSTIM IRIs outside `src/rdf/namespaces.js` (`CLAUDE.md` §5.1)**
      `P2`
      *Done 2026-12-31: the files named here import from `namespaces.js`, which
      gained `SSTIM_GRAPH` and `SSTIM_IMPLEMENTATION`.
      `src/rdf/namespaceLiterals.test.js` fails on a new quoted SSTIM address
      outside its allowlist of four files, each with its reason, and on an entry
      the allowlist no longer needs.*

- [ ] **Split the two largest components** `P2`
      *`src/ui/creator/PresetCreator.svelte` is 5,011 lines; its extraction is
      already tracked in §5 (Patch Studio). `src/ui/graph/OntologyGraph.svelte`
      is 4,683 lines and has no item: split it along its existing seams
      (loading, layout, rendering, panels) with tests on each extracted
      module, one module per commit. Ours.*

- [ ] **A lockfile for the hosted MCP adapter** `P2`
      *`services/sstim-mcp-remote/` has no `package-lock.json`, so each Netlify
      deploy resolves `@modelcontextprotocol/sdk ^1.27.0`,
      `@netlify/blobs ^11.1.12` and `zod ^3.25.0` afresh, and `npm audit`
      cannot run there. Commit one and confirm Netlify installs from it.
      Separately, the zod 4 move that `SECURITY.md` tied to "the next plugin
      upload" missed the uploads of 2026-12-17; plan it with the next one.
      Ours; the plugin uploads are Renato's.*

---

## Documentation review of 2026-12-22

A review of the documentation against the code, the live services and the
registries, on 2026-12-22 and 2026-12-23. What was wrong was corrected in place,
including the lines the review above had listed. What a text edit could not
settle is below. The decision about trademarks comes before anything is filed.

- [ ] **Listen to a stop in Safari** `P2`
      *Since 2026-08-10 a stop had cut the sound with a click instead of fading
      it over 50 ms; corrected on 2026-12-23 and measured in Chrome 159. Safari
      has the same Web Audio function and no headless mode, so it was not
      measured. Next step: play a `Carrier` in the Patch Studio in Safari, stop
      it, and listen for a click. Instrument: by ear. Renato, one minute.*

- [?] **Settle the trademark plan before filing anything** `P1`
      *Two documents disagree. `docs/ecosystem/IP_STRATEGY.md` says "Sensory
      Stimulation" is descriptive and gets no filing; §2 here has tasks to file
      it in Brazil (`P1`) and in the EU (`P2`). The classes for "BioSynCare"
      differ too (9 and 41 there; 9, 41 and 44 in §2), and §2 would file "BSC
      Lab", a name the public application no longer uses. Next step: Renato
      decides the names and the classes, with counsel where §2 asks for it; the
      edits are ours. Instrument: both documents list the same marks and
      classes.*

- [ ] **Finish the credit for the interview of 2026-07-22** `P2`
      *The live graph has named the interviewee as a contributor since
      2026-07-23, at notified status. The steps that would confirm it
      (`docs/ecosystem/INTERVIEW_PROTOCOL.md`, "Open remediation") were in no
      task here, and that document holds back every interview that would add
      public terms until they are done. Next step: Renato sends ADR 0035, ADR
      0036 and the neuromodulation terms for review, and asks the three consents
      named there; the record and the log then change to match. Instrument: the
      log in `docs/ecosystem/INTERVIEW_TARGETS.md` records the answer.*

- [x] **Check the live persistent links on a schedule** `P2`
      *Done 2026-12-31: `make w3id-live` sends 221 requests to w3id.org, compares
      status and `Location` with what the copy predicts, and opens the 50
      targets. `.github/workflows/w3id-live-check.yml` runs it on Mondays, on
      `w3c-cg/sstim` only. It passed that day, and failed on a copy whose person
      and organization rule was edited on purpose.*

- [x] **Teach `make truth-audit` the facts that went stale unseen** `P2`
      *Done 2026-12-31. `scripts/doc-references.mjs`, run by `make truth-audit`,
      compares what the tracked Markdown names with what exists: headings, `make`
      targets, `npm run` scripts, repository paths, links broken across two
      lines, the npm versions a reader would copy, and the 13 sentences that
      count the servers' tools. Paths absent on purpose are listed with a
      reason, and an entry no longer needed fails. `make adr-index` compares the
      "amended by" notes with the records, in both directions, and
      `ECOSYSTEM_INTEGRATION.md` is among the audited prose. Each rule has a
      case that fails. On its first run it found one mistake nobody had: the
      listing line prepared in `MCP_DISTRIBUTION.md` installed `@sstim/mcp`
      0.3.1.*

- [ ] **Check quotations and outside links on a schedule** `P2`
      *A product page quotes its owner's public pages. One quotation, about an
      MCP server, left its source within a week of being copied, and no check
      noticed. Nor does any check request an outside link: the 88 addresses in
      the directory, the listings on the Integration page, or the 295 in the
      living documents. On 2026-12-23 two plugin pages had moved, and DBpedia
      Archivo and SLTBR presented certificates a browser refuses. Next step:
      let the weekly `make adoption-snapshot` compare each quotation with its
      source, request each outside link, and list what changed; `quotes.mjs`,
      `links.py` and `doclinks.py` in `~/sstim-drafts/2026-12-22-docs-review/`
      do so in about a minute. Instrument: run on `16ac6b6`, it names the
      quotation and the two plugin pages this review corrected. Ours.*

- [ ] **Run the three browser checks CI leaves out** `P2`
      *`make audio-verify`, `make migrate-test` and `make session-conformance`
      are in no workflow; of the browser checks, only the Studio's is
      (`pages.yml`). The first is the only check that renders sound and measures
      it. All three passed by hand on 2026-12-23. Next step: let
      `scripts/migration-two-origin.mjs` and `scripts/session-conformance.mjs`
      find Chrome through `scripts/chrome-session.mjs` instead of a macOS path,
      then run all three in a scheduled workflow, apart from the push gate.
      Instrument: a scheduled run passes, and fails when a worklet is broken on
      purpose. Ours.*

- [x] **Run the two newer example tests in a gate** `P2`
      *Done 2026-12-31 for the first: `make sstim-package` runs it through
      `unittest discover`, which fails when it finds no test. Run as a script, as
      the other suites are, the file executes no test and exits 0. A converter
      broken on purpose fails it. The second stays a check by hand, because
      `flake.nix` has no PyNWB; `examples/tools/README.md` says so.*

- [x] **Let the Python client explain a missing certificate store** `P2`
      *Done 2026-12-31 in the source: on macOS the message names
      `Install Certificates.command` and `SSL_CERT_FILE=/etc/ssl/cert.pem`,
      elsewhere only the variable, and other network errors carry no such advice
      (`CertificateMessageTest`). Adopters get it with the client's next release.*

- [x] **Check the use cases against the published protocols** `P2`
      *Done 2026-12-31: `USE_CASES_AND_REQUIREMENTS.md` has a section that names,
      for each of the 14 use cases, the published protocols that exercise it, or
      "none" (seven of them), and lists six things the papers needed that no use
      case asks for, put to the group as question 8. The group reviews.*

- [ ] **Put the modality rule where a reader meets it** `P2`
      *SSTIM has two modality classes: `sstim:SensoryModality`, for what a
      technique or an assessment is about, and `sstim-ex:PerceivedModality`, for
      what a channel engages. The rule is in the editorial note of
      `sstim-ex:StimulusChannel`, first released in 0.15.0, but neither
      modality class repeats it, and `TERM_INDEX.md` shows definitions only:
      this review first filed the rule as missing. Next step: one scope note on
      each class, in `static/ontology/sstim-common.ttl` and
      `static/ontology/sstim-exposure.ttl`, once Renato names the two files
      (`CLAUDE.md` §3.4); the draft is ours.
      Instrument: both notes are in the next release, and `make validate`
      passes.*

---

## 1. Reference Documents

Nothing left. Every reference file planned before the software was built exists;
the original checklist is in [`docs/DELIVERED.md`](docs/DELIVERED.md) §1.

---

## 2. IP and Legal

Tasks with time-sensitivity. Defensive publications in particular:
once `docs/technical/BREATHING_MODEL.md`, `SYMMETRY_SYSTEM.md`, and
`MARTIGLI_BINAURAL.md` are committed to the public repo, that commit
timestamp establishes prior art. The IP.com and arXiv submissions
below are belt-and-suspenders — not strictly required but create
indexed, examiner-searchable records.

### Defensive publications (do immediately after P0 documents exist)
- [ ] Submit `BREATHING_MODEL.md` to IP.com Defensive Publication `P1`
      *Note: use the technical spec content as-is; IP.com requires
      enabling disclosure — the level of detail in the doc is sufficient*
- [ ] Submit `SYMMETRY_SYSTEM.md` to IP.com Defensive Publication `P1`
- [ ] Submit `MARTIGLI_BINAURAL.md` to IP.com Defensive Publication `P1`
- [ ] Submit combined BSC techniques overview to arXiv (cs.SD section) `P1`
      *Note: arXiv submission requires institutional affiliation or
      endorsement. Renato has PhD credentials; check arXiv endorsement
      process for cs.SD. Alternative: IACR ePrint or OSF Preprints*
- [ ] Record IP.com submission receipts and arXiv IDs in
      `docs/ecosystem/DEFENSIVE_PUBLICATIONS.md` `P1`
      *Tracker file exists; receipts remain pending until the external
      submissions are actually filed.*

### Trademark filings — Brazil (INPI) — do in P1
*Settle the plan first: this section and `IP_STRATEGY.md` disagree
([documentation review](#documentation-review-of-2026-12-22), first item).*
- [ ] File "BioSynCare" — Classes 9, 41, 44 — INPI-BR `P1`
      *Note: R$355–415 per class for small entity. File via e-INPI portal.
      24–36 month examination timeline. First-to-use jurisdiction.*
- [ ] File "Sensory Stimulation" / "Captação Sensorial" — Classes 9, 41 `P1`
      *Note: "Sensory Stimulation" is descriptive and likely not trademarkable; assess with counsel.
      File in Portuguese as "Captação Sensorial" as primary Brazilian mark.*
- [ ] File "BSC Lab" — Class 9 — INPI-BR `P1`
- [ ] File "Seraphony" — Class 9, 42 — INPI-BR `P1`
      *Note: Seraphony is the AI session generation feature name.
      Worth protecting separately as it may become a distinct product.*

### Trademark filings — EU (EUIPO) — do in P1-P2
- [ ] File "BioSynCare" — Class 9 minimum — EUIPO `P1`
      *Note: ~€850 for one class. Renato operates from Modena, Italy.
      Priority: do this. EU protection essential for commercial app.*
- [ ] File "Sensory Stimulation" — Classes 9, 41 — EUIPO `P2`
      *Note: lower urgency than BioSynCare; file once Brazilian
      application is confirmed accepted*

### Copyright registration
- [ ] Register the private BioSynCare/BSC preset catalog v0.9.1 as a corpus
      with INPI-BR `P1`
      *Note: ~R$150–200. Establishes timestamped authorship record.
      Important before catalog grows further. This is a BioSynCare legal/IP
      task, not a BSC Lab RDF publication task.*
- [ ] Contributor agreement with Riccardo Berti clarifying IP ownership
      of BioSynCare React Native codebase `P0`
      *Note: urgent — do before further BioSynCare commits. Simple
      work-for-hire clause or joint ownership declaration.*

### Registries
- [~] **Correct BioPortal's displayed release date after bundle stability lands** `P1`
      *The public submission list showed the submitted `0.16.0` as Released 2026-04-12 even
      though the frozen release declares `dct:issued 2026-08-18`. BioPortal's
      current metadata schema maps its `released` field from `dct:created` before
      `dct:issued`, and its extractor stops at the first populated mapping, so the
      column is showing SSTIM's truthful ontology creation date rather than the
      version's issue date. **The deterministic bytes were deployed and
      submission 28's pull/home/repository/source/docs/issues fields were moved
      to W3C-CG on 2026-09-01; the captured baseline is current ID 28 and 28
      rows.** The first nightly pull is expected to create one final transition
      row. Capture that new latest/current submission
      ID, wait through the following unchanged nightly pull, and confirm its ID
      and the row count do not change. Historical archived duplicates will
      remain. Then PATCH that captured `0.16.0` submission to 2026-08-18 and
      verify the displayed value;
      repeat the numbered post-deploy procedure in `REGISTRY_SUBMISSIONS.md` for
      each genuine release while preserving `dct:created` in SSTIM's metadata.*

      *The previous release, 0.18.0, went out 2026-09-23 with ledger bytes 1344615
      (sha256 `27ec42ea…2392ef4`). 0.19.0 went out 2026-10-10 with ledger bytes
      1379859 (sha256 `e6006592…532f605`). The next nightly pull should create
      its submission: capture that ID, confirm it survives a second unchanged
      pull, then PATCH it to Released 2026-10-10 and check the Version IRI reads
      `https://w3id.org/sstim/0.19.0`, as it was then (the item below).*

      *2026-10-11: three rows still showed 2026-04-12 and are corrected.
      Submissions 29 (the captured 0.16.0 transition row), 31 (0.17.0) and 32
      (0.18.0) were PATCHed to their `dct:issued` dates, 2026-08-18, 2026-09-07
      and 2026-09-23. Each had gone weeks with no newer row, which is the
      stability step 4 asks for, and read-back shows all three with the count
      still 32 rows. 0.19.0 had not been pulled by 18:30 UTC although both
      origins have served its ledger bytes since 2026-10-10, so its row
      (expected 33) is still to capture, prove stable, and PATCH.*

      *2026-10-12, 15:10 UTC: still no 0.19.0 row, and the stall is BioPortal's,
      not ours. Across all 1,267 ontologies the `/submissions?include_status=ANY`
      listing holds no submission created on 10-09, 10-10 or 10-11, and the one
      created on 10-12 (HCMO) is a manual one still waiting for its file; the
      pull URL answers 200 with the ledger bytes. The recovery that worked for
      0.17.0, a submission created through the API against the same
      `pullLocation`, is prepared for the maintainer to run rather than run
      from an agent session. Either way the row then needs its date PATCHed.*

      *2026-10-19: 0.20.0 went out with ledger bytes 1562519 (sha256
      `0bdb0598…849c548`). After the nightly pull creates its row, capture the
      ID, confirm it survives a second unchanged pull, then PATCH it to
      Released 2026-10-19 and check the Version IRI reads
      `https://w3id.org/sstim/0.20.0`, the release that was then current.*

      *2026-11-01: 0.21.0 went out with ledger bytes 1574820 (sha256
      `44dd0bc0…42cf068`). The pull URL serves the latest frozen release, so
      once this deploy lands BioPortal's nightly pull sees 0.21.0: if 0.20.0
      never got a row, no pull will now create one. Whether it did was not
      measured; the public page answered 403 to a scripted request. After the
      pull creates the 0.21.0 row, capture its ID, confirm it survives a second
      unchanged pull, then PATCH it to Released 2026-11-01 and check the
      Version IRI reads `https://w3id.org/sstim/0.21.0`, the release that was then current.*

      *2026-12-13, read with the stored API key: rows 33 (0.19.0, created
      2026-10-16), 34 (0.20.0, 2026-10-19) and 35 (0.21.0, 2026-11-01, the
      current row) exist, 35 rows in all and none newer, so each had outlived
      its unchanged pulls. All three showed 2026-04-12 and were PATCHed to
      2026-10-10, 2026-10-19 and 2026-11-01 (HTTP 204), then read back through
      the API; the web page answers 403 to scripts. Next: the same steps for
      0.22.0, then the homepage and documentation PATCH that
      `REGISTRY_SUBMISSIONS.md` describes, because each new row takes both
      from the file.*

      *2026-12-24: 0.22.0 went out with ledger bytes 1578215 (sha256
      `6221aeb6…4553e6d3`), and both sites serve it. After the nightly pull
      creates its row, confirm the row survives a second unchanged pull, then
      PATCH it to Released 2026-12-24 with its homepage and documentation, and
      check the Version IRI reads `https://w3id.org/sstim/0.22.0`. Ours, with
      the stored API key.*

      *2026-12-25, 05:28 UTC, read with the stored API key: the pull created row
      36 (0.22.0, 36 rows in all). It parsed completely and carries the Version
      IRI `https://w3id.org/sstim/0.22.0`. It shows Released 2026-04-12 and the
      manifest as its documentation; its homepage is already right. Next, after
      one more nightly pull (from 2026-12-26): if the current row is still 36
      and the count still 36, PATCH Released to 2026-12-24, then documentation
      to `https://w3c-cg.github.io/sstim/ontology/docs/`.*

- [~] **Confirm and, if necessary, correct BioPortal's current Version IRI** `P1`
      *The portal historically retained `https://w3id.org/sstim/0.14.0` after
      development bundles correctly omitted a version IRI. The deterministic
      frozen `0.16.0` artifact carries exactly
      the submitted `https://w3id.org/sstim/0.16.0`. **Authenticated API read-back confirmed
      that value on current submission 28 on 2026-09-01.** After the transition
      pull and subsequent
      unchanged-pull stability check, inspect the latest/current submission in
      the API and UI. If the field remains stale, correct that current row only,
      verify the displayed/resolved value, and preserve archived submissions as
      history. Repeat this check for each genuine release.* *Read back
      2026-10-11: rows 31 and 32 carry the Version IRIs submitted for 0.17.0
      and 0.18.0 respectively.* *Read back 2026-12-13: rows 33, 34 and 35
      carry those of 0.19.0, 0.20.0 and 0.21.0.*

- [x] **Automate the DBpedia KG Catalog release refresh** `P3`
      *[dbpedia/kg-catalog#53](https://github.com/dbpedia/kg-catalog/pull/53)
      was merged by @m1ci on 2026-09-03 (merge commit `4a345a03`), and both exit
      conditions have since been measured. The catalog bot promoted the W3C-CG
      0.16.0 distribution from `pending` to `active` 23 seconds after the merge
      (commit `630e960b`), and the Databus version `2026.08.18` now carries that
      file at 788555 bytes with the PR's sha256. The first scheduled daily run
      after the merge (`Daily KG Release Check` 33841539799, 2026-09-04) logged
      "SSTIM KG metadata is current at 0.16.0", the version submitted then, and wrote
      nothing, so the updater
      is idempotent in production and not only in the pre-merge rehearsal. The
      catalog now tracks stable tags without a submission; see
      [REGISTRY_SUBMISSIONS.md](docs/ontology/REGISTRY_SUBMISSIONS.md).*

- [~] **SNOMED Affiliate Licence: approved 2026-09-04; the 2027 declaration left** `P2`
      *Approved the afternoon it was applied for, and found only on 2026-12-13:
      MLDS mailed "Your application for using SNOMED CT has been approved" at
      15:02 UTC on 2026-09-04, and the Chief Digital Information Officer wrote
      at 15:20 UTC that he had approved it. Neither reached this file, which
      said "awaiting approval" for three months. The comment block in
      `static/ontology/sstim-alignments.ttl` was corrected for 0.22.0, on
      Renato's instruction; earlier frozen releases keep their text. Left: the
      yearly usage declaration. Read in the MLDS
      account on 2026-12-13: the 2026 declaration (2026-01 to 2026-12) was
      submitted with the application on 2026-09-04 and stands, with agreement
      type "Affiliate - Public Good" and standing "In Good Standing". MLDS asks
      for each year's declaration by 15 January, so between 1 and 15 January
      2027 Renato signs in, opens Usage Reports, and if it offers a 2027 period,
      clicks New Report, checks the text carried over from 2026 and clicks
      Submit Declaration. A dashboard that loads with blank account fields
      needs a sign-out and sign-in first; until then New Report spins.*

      *SNOMED International replied on 2026-09-04 offering a no-fee "public good"
      affiliate licence for the two mapping statements in the alignment module,
      applied for through MLDS, with a note to their Chief Digital Information
      Officer so he can process it. Recorded in the
      access-limited correspondence tree, `.private/correspondence/2026-09-04-snomed/`.
      Recommendation there was to apply and change no triples, and that is what
      happened: submitted 2026-09-04 in the name of Aeterni Anima (organisation
      type "Other / Non-formalized"), Public Good agreement, Academic /
      Development usage, Italy as the sole non-Member country, no hospitals, no
      practices, no sublicensed institutions. Account standing at submission:
      "Applying".*

      *Three things to carry into the decision. The narrow question we asked, on
      whether reference-only IRI use needs a licence at all, was not answered
      either way, and must not be recorded as though it were. The offer of
      permission to "include more content" does not permit publishing SNOMED
      content in a CC BY 4.0 artifact, because an Affiliate must sublicence its
      users and a sub-licensee may not distribute SNOMED Content or Derivatives,
      neither of which an anonymous download can satisfy; the IRI-only design
      therefore stands regardless of the outcome. And the licence binds a legal
      person, which the Community Group is not, so applying makes an individual
      the annual reporting party for a community artifact. Resolved by filing in
      Aeterni Anima's name, with the usage text naming SSTIM, the Community Group
      and the CC BY 4.0 publication so that what the licence covers matches what
      is actually published.*

      *Implementation Status was declared **Live / Implemented**, and the first
      reading here said development, which was wrong. The mappings are absent
      from every frozen release (0.16.0 was tagged four days before they landed),
      but both public origins serve them today at HTTP 200. Absence from a
      release is not absence from deployment.*

      *Also blocked on this: `static/ontology/sstim-alignments.ttl` still says the
      reply is pending. It is protected under `CLAUDE.md` §3.4, so its comment
      block changes only on an instruction naming the file; the replacement text
      is drafted in the outreach record.*

- [x] **Get one inbound reference from a term-level source** — **done
      2026-09-06**, 29 of them `P1`
      *Wikidata item [`Q141325360`](https://www.wikidata.org/wiki/Q141325360) for
      the ontology, then 29 `P2888` statements on the mapped items, published as
      two generated QuickStatements batches under the `Rfabbri` account.
      `make wikidata-inbound` went from 0 of 32 to 29 of 32; the three unlinked
      are the `relatedMatch` rows held back by design. The rest of the surfaces
      below remain open.*

- [~] **DBpedia Archivo publishes a development snapshot as SSTIM, and only
      their crawler can replace it** `P1`
      *Measured 2026-09-20, and two of three readings moved since 2026-09-02.
      The download is repaired: `/download?o=https%3A//w3id.org/sstim&f=owl`
      answers 200, redirecting to Archivo's Leipzig file store, which serves
      2043064 bytes of RDF/XML where the 500 used to be. The Databus artifact is
      still missing, `databus.dbpedia.org/ontologies/w3id.org/sstim` 404 against
      a `foaf` control at 200, so the deploy step that failed at submission has
      never succeeded. The new finding is the content. Archivo holds exactly two
      versions, both crawled 2026-08-17 and nothing newer, and that
      snapshot carries `owl:versionInfo "0.16.0-dev"`, a development line. `https://w3id.org/sstim` today serves `0.17.0`
      with its own `owl:versionIRI`, so the public record shows a development
      snapshot as the ontology.*

      *Attempted 2026-09-20 and measured, rather than assumed. A re-add does
      nothing: `/add` answers "The Ontology is already part of Archivo!" and
      stops at the index check, which is the correct behaviour and exactly what
      [dbpedia/archivo#58](https://github.com/dbpedia/archivo/issues/58)
      predicted when we filed it on 2026-08-18. There is no user-side way to
      request a re-crawl, so the record cannot be repaired from here.*

      *What did change is the reason to wait. Archivo's crawler resumed on
      2026-09-15 after roughly seven months: 154 crawls between 09-15 and 09-19
      across 2010 listed entries, currently working through
      `purl.obolibrary.org/obo/*`, so a sweep is in progress and ours sits
      behind it. Reported on #58 with the measurement, along with the Databus
      artifact still answering 404. Re-check the row after the sweep passes; if
      the 2026-08-17 timestamp is still there in a few weeks, ask again.*

      *Both licence ✘ are explained, measured 2026-09-23 with Archivo's own
      shapes rather than guessed at. `shacl-library/license-I.ttl` and
      `license-II.ttl` in its repository target every `owl:Ontology` and every
      `skos:ConceptScheme`. In the copy Archivo holds (the development
      snapshot crawled 2026-08-17, 10436 triples), all 67 concept schemes lack `dct:license`, so both fail. Run
      against the 0.17.0 document the namespace serves today, both conform: 16
      ontology headers and 68 schemes, every one licensed. `Consistency` is no
      finding either: the info page records ❔ for both snapshots, not ✘, so no
      reasoner verdict exists. A crawl of any release should clear both licence
      checks with no change here.*

      *2026-12-12 and 2026-12-13: `archivo.dbpedia.org` refused connections
      both days, so the record could not be read; #58 has had no maintainer
      comment since our 2026-09-20 report. 2026-12-22 and 2026-12-23: the
      address answers, but with a certificate for `data.dbpedia.io` and an
      unrelated monitoring page, so the site itself is still away. Next step:
      read `https://archivo.dbpedia.org/info?o=https://w3id.org/sstim` until
      it shows a record again, then decide whether to write on #58. Ours.*

- [x] **LOV: listed 2026-09-28, record corrected 2026-09-29**
      `P1`
      *Measured 2026-09-20. `/dataset/lov/vocabs/sstim` is 404 against a `skos`
      control at 200, so SSTIM is still absent 72 days after the 2026-07-10
      suggestion. LOV is not the reason: it inserted `rcao` on 2026-09-11 and
      updated `oso` on 2026-09-15, five insertions in the last month, and the
      site now carries PIONERA project funding. The channel is what changed.
      `/dataset/suggest` renders a heading and a metadata recommendations PDF
      with no form, no fields and no endpoint, and the only address the site
      exposes is the About page mailto carrying three curators. A suggestion
      sent into a form that no longer exists is the simplest explanation for a
      record that never appeared, and it is consistent with what was already
      recorded: the submission was never provable from outside.*

      *The gap on our side is closed, 2026-09-20 in source and served since it
      was released in 0.18.0 on 2026-09-23. The namespace resolves to the newest release
      by design (ADR 0055), so until then it negotiated to a document that was
      still 0.17.0 and held no `foaf:name`, measured 2026-09-23. The served namespace carried
      every LOV-recommended field except an agent name: `dct:creator` was a bare
      ORCID IRI, `dct:publisher` a bare GitHub IRI, and the document held no
      `foaf:name` at all, so LOV's Agents index, a first-class surface there,
      had nothing to extract without dereferencing. `sstim-core.ttl` now types
      both and names them as their own authorities record them, and `void.ttl`
      carries the same statements for a catalogue that reads the dataset
      description and not the ontology. The Stimulus plus Exposure catalogue
      deliberately does not repeat them, because `make module-boundaries`
      requires one authoritative source per subject, external ones included.*

      *The message was **sent 2026-09-20** to all three curators, the only
      channel the site still exposes: what is absent, that the form is gone,
      what SSTIM was at 0.17.0, and one question about the current channel. The
      dated record is in
      [REGISTRY_SUBMISSIONS.md](docs/ontology/REGISTRY_SUBMISSIONS.md).*

      ***María Poveda-Villalón replied**, and on 2026-09-22 she was sent the
      prior release, 0.17.0, merged into one Turtle file with a single
      `owl:Ontology` header, plus the `sstim-full.owl` link, which now serves
      0.18.0. Still
      absent 2026-09-27 at `/dataset/vocabs/sstim`, LOV's current path.*

      ***Listed 2026-09-28**, holding v0.17.0 as the single-header file that was
      sent. Two fields are wrong: the record's `uri` is
      `https://w3id.org/sstim/technique` and its description is the stimulus
      module's, most likely read from the namespace document's sixteen
      headers. `make registry-verify` reports both until they change. **Sent
      2026-09-28:** one reply asking for those two, the W3C Community Group as
      publisher, a homepage and a Health tag, with 0.18.0 attached as one file.
      **All five applied 2026-09-29** and read back from the API record, with
      v0.18.0 added byte-identical to the file sent; `make registry-verify`
      reports 0 wrong. Loose ends, not tasks: term search not indexed yet, and
      the publisher agent's identifier is its name rather than the group's
      URL.*

      *The publisher request ran ahead of the files, and
      [ADR 0059](docs/decisions/0059-community-group-publishes-sstim.md) caught
      them up on 2026-09-29: every header names the group from 0.19.0.*

- [~] **After 0.19.0 ships, move registry publishers to the Community Group** `P2`
      *[ADR 0059](docs/decisions/0059-community-group-publishes-sstim.md). Every
      header and `void.ttl` name `https://www.w3.org/community/sstim/` from
      0.19.0; releases through 0.18.0 name `https://github.com/laBioSynCare`.
      Update a registry only once it carries 0.19.0, so its publisher matches
      the files it holds: BARTOC's publisher field, FAIRsharing's organisation
      link, and offer LOV the 0.19.0 file. Values and record in
      [REGISTRY_SUBMISSIONS.md](docs/ontology/REGISTRY_SUBMISSIONS.md).*

      *2026-12-13: LOV was asked by email for 0.19.0 to 0.21.0 and for the
      group's URI on its publisher agent. BARTOC now describes 0.21.0, its
      extent refreshed through
      [gbv/bartoc.org#426](https://github.com/gbv/bartoc.org/issues/426) the
      same day. Its publisher field, still "BSC Lab (Æterni Anima)" at
      `https://github.com/laBioSynCare`, was asked for in
      [gbv/bartoc.org#428](https://github.com/gbv/bartoc.org/issues/428) that afternoon,
      together with its download: the file its maintainer said BARTOC will
      harvest, `ontology/sstim-namespace.ttl`, is the development head
      (it was `0.22.0-dev` that day), so the issue proposes `https://w3id.org/sstim`,
      which serves the latest release's Turtle to any client.
      FAIRsharing's organisations were updated the same day: the group now
      leads them (item below). Left: LOV and BARTOC, both asked. 2026-12-14:
      LOV's publisher agent carries the group's URI, and its curator will add
      the three versions separately from one Turtle file each, sent that day
      as assets of the w3c-cg releases.*

      *2026-12-23: BARTOC's curator had closed #428 as completed on 2026-12-14,
      but bartoc.org timed out, so the record is unread; LOV still holds only
      0.17.0 and 0.18.0. Next step: read `publisher` and `distributions` in
      `https://bartoc.org/api/data?uri=http://bartoc.org/en/node/21154`. If the
      group and a release file are there, only LOV is left. Ours.*

- [!] **Submit SSTIM to LovPortal (LIRMM): closed to deposits for now** `P1`
      *Corrected 2026-12-13. LovPortal's maintainer answered and closed #3 on
      2026-09-10: account creation and deposits are deliberately not allowed
      on the prototype, while they look for an adoption strategy before making
      it a read/write portal. Registration is closed by design rather than
      broken, and the answer went unrecorded for three months. Nothing to
      send; re-check `lovportal.lirmm.fr` for word that deposits are open.*

      *Raised 2026-09-06. `lovportal.lirmm.fr` is an OntoPortal instance, the same
      software and API as BioPortal, describing itself as a gateway to reusable
      semantic vocabularies. 755 vocabularies, SSTIM absent, and 754 of the 755
      administered by `admin`, so the corpus is a bulk import rather than a
      curated queue. The closest fit of any registry left, and the procedure is
      one already run once.*

      *Blocked on their side, not ours, reported 2026-09-06 as
      [lovportal/project-management#3](https://github.com/lovportal/project-management/issues/3):
      the registration form's reCAPTCHA site key is not valid for
      `lovportal.lirmm.fr`, so there is no challenge to solve and the form always
      rejects the submission, and its ORCID validator refuses a valid ORCID whose
      check digit verifies and which resolves 200. Nobody can register today. The
      issue offers the vocabulary directly in case they would rather ingest it
      than fix registration first.*

      *When an account does exist: `/ontologies/new` redirects when logged out.
      Create one, save the key to the gitignored `docs/credentials/lovportal.md`,
      and the submission is three prepared commands
      (`~/sstim-drafts/lovportal-submit.sh`). One decision first, recorded in
      [`REGISTRY_SUBMISSIONS.md`](docs/ontology/REGISTRY_SUBMISSIONS.md): submit
      the OWL bundle, matching BioPortal, or take the chance to submit the SKOS
      vocabulary, which is the only form in which the 551 concepts become
      searchable and mappable on an OntoPortal instance.*

- [–] **Keep going: the surfaces that still hold no SSTIM reference** `P1`
      *Superseded 2026-12-23. Everything this item put in order is done: the
      Wikidata links and the Community Group report (2026-09-07), the
      schema.org markup (2026-09-06) and four Bioregistry prefixes
      (2026-09-09). Of the surfaces it called absent, Zazuko and TIB were
      asked on 2026-12-13, OLS4 declined, and AberOWL is in the presence
      follow-ups (§7), which now hold every outside entry still open. What
      each surface answered is in
      [`INBOUND_REFERENCES.md`](docs/ontology/INBOUND_REFERENCES.md) and
      [`SSTIM_PRESENCE.md`](docs/ecosystem/SSTIM_PRESENCE.md).*

- [x] **Choose how Wikidata edits get made: bot password or QuickStatements**
      `P1`
      *Decided 2026-09-07: a bot password, used by `make wikidata-submit`, which
      does a dry run unless given `WRITE=1`. Detail in
      [`WIKIDATA_CONTRIBUTION.md`](docs/ontology/WIKIDATA_CONTRIBUTION.md).*

- [x] **Publish a W3C Community Group report — done 2026-09-07** `P2`
      *Registered as a Draft report and now listed in the W3C community reports
      index: <https://w3c-cg.github.io/sstim/reports/vocabulary/>. Announced the
      same day at
      <https://www.w3.org/community/sstim/2026/09/07/sstim-vocabulary-published/>,
      which names the namespace, the manifest, the concept DOI and the report, so
      w3.org now carries SSTIM on two pages where it carried it on none.*

      *Two things learned. The CG origin is served from the `w3c-cg/sstim` mirror,
      which was 28 commits behind, so the report URL 404ed until it was pushed:
      push that remote before pointing anything external at a new page there.
      Released ontology artifacts are unaffected, since `w3id.org/sstim` resolves
      to the latest frozen release rather than the development line. And a Final
      report must live on a `w3.org` domain with frozen content, which is the next
      decision rather than this one.*

      *Draft written 2026-09-07 at `static/reports/vocabulary/index.html`, live
      with the site at `https://w3c-cg.github.io/sstim/reports/vocabulary/`. A
      ReSpec document with `specStatus: CG-DRAFT` and `group: sstim`, which
      supplies the boilerplate the W3C report requirements ask for: the CG draft
      logo, the CLA copyright block, the group link, and the status language that
      keeps a report from reading as a standard. Covers scope, namespace and
      identifiers, modules and profiles, conformance, external mappings, and
      versioning and citation. Publishing it into the W3C reports index is a
      chair action and cannot be done from here.*

      *Raised 2026-09-05 while looking for inbound references. `w3c.json` already
      declares `repo-type: cg-report` and the group page states that chairs, when
      logged in, may publish draft and final reports, so the mechanism is in
      place and unused: the W3C community reports index returns nothing for
      SSTIM. It would put a document citing the namespace on `w3.org`, under
      W3C's publication process rather than ours, which is the highest-authority
      inbound reference currently available and the one that most changes how the
      work reads to an outside reviewer.*

- [x] **Add schema.org markup for the ontology** — **done 2026-09-06** `P2`
      *A schema.org `Dataset` node now ships in the head of `/namespace`, the
      route ADR 0055 makes the HTML branch of `https://w3id.org/sstim`, and not
      on the entrance, which is about the Workbench rather than the dataset.
      Every IRI in it is persistent (namespace, concept DOI, ORCID, canonical
      Turtle catalogue), so a self-hosted copy contributes to one `@id` instead
      of minting a rival record; every value is imported from
      `releaseMetadata.js`, and `make truth-audit` gained four comparisons
      against `sstim-core.ttl` and `void.ttl` so the markup cannot outlive a
      licence, title or distribution change. Verified in `dist/`, not in source:
      the built page carries the block and it expands to 44 triples about
      `https://w3id.org/sstim` against the real schema.org context.*

      *An earlier note here claimed no `sitemap.xml` or `robots.txt` existed.
      Wrong: `scripts/gen-discovery.mjs` generates both, plus `llms.txt`, during
      the CI build, and the deployed site serves all three, with `/namespace/`
      among the sitemap's 18 URLs. The claim came from `ls static/` and a local
      build log, neither of which can see a CI-generated file.*

- [ ] **Decide whether BioPortal should carry SSTIM's SKOS layer at all** `P2`
      *Measured 2026-09-05 while checking whether the new alignments could be
      pushed to BioPortal as class-to-class mappings. They cannot. The submission
      is ingested as OWL, its metrics read 181 classes, 301 properties and 637
      individuals, and the 551 dual-typed SKOS concepts land among the
      individuals: `search?q=Alpha&ontologies=SSTIM` returns 0, so does
      "Transcranial Direct Current", while "Frequency Band" and "Preset" return
      their `sstim#` classes, and `/classes/<techTDCS IRI>` answers 404. The
      technique, band, phenomenon and modality vocabulary is therefore unfindable
      by label in the registry chosen for biomedical browsing, and `POST
      /mappings` has nothing on our side to attach a concept-level row to.*

      *Unverified and needed before acting: whether a SKOS-format submission
      would index the concepts as browsable terms. No open SKOS record was found
      to confirm the behaviour, and AGROVOC answers 403. If it holds, the
      question is a second BioPortal record for the vocabulary beside the OWL
      bundle, and whether two records for one artifact is worth the
      discoverability. Full measurement in
      [`REGISTRY_SUBMISSIONS.md`](docs/ontology/REGISTRY_SUBMISSIONS.md).*

- [x] **Migrate FAIRsharing record 8494's mutable links to W3C-CG**, **done 2026-12-13** `P2`
      *The public record still exposes the legacy homepage. FAIRsharing edits
      require its signed-in SPA/API, and the available in-app browser runtime
      failed to start on 2026-09-01. In one authenticated edit, replace the
      homepage, Browse SSTIM URL/doc URL, and support docs/repository/issues;
      ensure the versioned whole-set download uses `sstim-namespace.ttl`, add
      the live BioPortal cross-reference, and preserve record 8494, its
      FAIRsharing DOI, the Zenodo DOI, and W3ID identity. Verify whether the
      intended BSC Lab maintaining-organisation link exists; if absent, add it
      without changing publisher identity. Exact values are in
      `REGISTRY_SUBMISSIONS.md`.*

      *2026-12-13: the record's public structured data now carries
      `https://w3c-cg.github.io/sstim/ontology/docs/` (`mainEntity.identifier`)
      and no legacy link. The rest cannot be read from here: the API answers
      401 and the page renders in the browser, so a signed-in look finishes
      this.*

      *Finished 2026-12-13 by Renato in the signed-in editor, each tab read
      back there. The organisations now lead with the W3C Sensory Stimulation
      Vocabulary Community Group as `maintains`, types Consortium and
      Publisher (FAIRsharing has no "publishes" relation); BSC Lab stays
      `maintains` but is no longer lead; BioSynCare stays `collaborates_on`.
      The BioPortal record is cross-referenced. The data process pinned to
      0.16.0 was removed rather than re-pinned, so the two left never go
      stale. Details in
      [`REGISTRY_SUBMISSIONS.md`](docs/ontology/REGISTRY_SUBMISSIONS.md).*

- [x] **Correct the prefix.cc registration** — **done 2026-08-18**, hours after it
      was found. All four serialisations now serve `https://w3id.org/sstim#`,
      verified by `make registry-verify`. The hash URI was added as an
      alternative and voted above the slash one, which remains listed but
      outranked; prefix.cc serves the top-ranked URI, so the gate is what says
      whether it still wins. `P0`
      *Found 2026-08-18 by `make registry-verify`, the first time anything
      fetched it. Every term IRI a consumer builds from the registered prefix is
      wrong and 404s: `https://w3id.org/sstim/Preset` does not resolve. The
      tracker asserted the hash form and marked the entry DONE, so this had been
      wrong and unnoticed since before 2026-07-11.*

      *It needed a signed-in account, so Renato did it: "Add alternative URI" with
      `https://w3id.org/sstim#`, then voted it above the slash form.*

      *Note the site's TLS certificate expired 2025-12-31, so `https://prefix.cc`
      fails certificate validation and plain `http://` is the only way to read
      it. That is probably why nobody checked.*

- [ ] Get native review of the Italian, Portuguese and Spanish labels `P2`
      *On 2026-12-09, `make language-coverage` passed for 645/645 concepts in
      80/80 schemes. The [review request](https://github.com/laBioSynCare/laBioSynCare.github.io/issues/15)
      asks domain practitioners to check individual vocabulary labels for meaning
      and idiomatic usage, starting with public discovery and acknowledgment.*

      *`make language-coverage` now gates one mechanical property — a
      translation must not give two concepts the same label where English
      distinguishes them — and that found four real defects with no native
      speaker involved: `actionStoppedSession` colliding with
      `eventSessionInterrupt` in it/pt, `relatednessUnknown` with
      `reviewerUnknownRelationship` in pt/es, and `actionDeclined` reading
      "refused" in Portuguese for a concept about declining to answer. All are
      corrected. **This is not review.** It cannot see register, idiom, or a
      label that is simply wrong without colliding with anything.*

### Session model
- [x] Decide who mints the identifiers of exported sessions and user
      annotations `P3`
      *Decided 2026-12-03:
      [ADR 0074](docs/decisions/0074-users-data-is-never-minted-in-sstims-namespace.md).
      Users' data is never minted under `w3id.org/sstim`: it is named by a
      name-based `urn:uuid` or a base its holder controls, and the validator
      keeps its protection. Annotations, session projection and session
      packages were changed the same day; an exported package now passes
      `sstim validate`. `w3id.org/sstim/session/` was considered and rejected
      (it is the session module's IRI, and it would put users' data in the
      standard's own namespace).*
- [ ] Store a session record's base with the record when an exporter ships
      `P3`
      *ADR 0074 "Not done": no interface exports session records or packages
      yet. When one does, mint the base once (a `urn:uuid:<uuid>#` or the
      holder's own) and keep it in the record, because a session's local ids
      are not unique beyond it; `static/schemas/session.schema.json` needs a
      field for it.*
- [ ] Add the minimum event bridge that lets a session timeline name what was
      presented `P2`
      *Measured 2026-08-22 and recorded in
      [`docs/ecosystem/HED_BIDS_INTEROP.md`](docs/ecosystem/HED_BIDS_INTEROP.md):
      every concept in `sstim-v:SessionEventTypeScheme` is a system, transport or
      session-lifecycle event, and `sstim:SessionEvent` carries four properties
      (`hasEventType`, `hasChangedParameter`, `parameterValueBefore`,
      `parameterValueAfter`), none of which can reference a stimulus, a channel
      or a specification. Of the four event families a HED projection needs,
      SSTIM has one: device and system. Stimulus-presentation,
      participant-response and contextual events are absent.
      `eventPlaybackStart` is transport control, not stimulus onset, and HED
      annotates occurrences of stimuli. This, not the timeline or the clock, is
      what blocks the **complete** event bridge. The mapping (0.6.0) projects the
      eleven existing native event types and gates three synthetic bundles; it
      deliberately does not pretend this prerequisite is closed.*

      *The fix is deliberately **not** an event vocabulary. HED owns "what kind of
      occurrence was this", and duplicating the standard SSTIM chose in order to
      avoid duplicating it is the failure mode ADR 0025 names. The minimum is a
      relation from a `SessionEvent` to the thing presented, plus enough event
      types to discriminate a presentation from a participant response from a
      system occurrence. SSTIM supplies that something was presented, at time t,
      per this specification; HED supplies what kind of thing it was. Roughly two
      relations and a handful of types.*

      *Write the ADR before the terms. This changes published session semantics
      in a module that already ships with SHACL and a JSON-LD context, and three
      open questions below sit downstream of the same decision: the safety-event
      exposure boundary (module coupling), engine identity, and the shape of
      generated HED definition bodies, which is with the HED Working Group. Do
      not mint terms while that thread is open. Protected files under
      CLAUDE.md §3.4.*

- [x] Decide whether SSTIM needs a parameter-change session event type — **yes,
      shipped 2026-08-18**, the same day it was raised `P2`
      *`sstim-v:eventParameterChanged`, `sstim:StimulationParameterKind` with its
      five modality-neutral kinds, and the before/after value properties now
      exist, constrained by SHACL and exercised by the segmented demonstrator
      bundle. The design question below resolved to* both *rather than either:
      a discrete change the plan does not contain is an event; a modulation the
      specification already declares in full stays declarative and is rendered as
      a trace. That line lives in `sstim:hasChangedParameter`'s scope note so it
      binds future records, not just this ADR. Original reasoning kept below.*

      *Raised 2026-08-18 while building the modulated HED demonstrator. ADR 0025
      decision 5 allows a time-varying stimulus to be carried as **either**
      piecewise events **or** a linked trace. Only the trace was available:
      `sstim-v:SessionEventTypeScheme` has ten types — session and playback
      lifecycle, safety, observation — and none of them means "a parameter
      changed", so there is nothing to hang a breakpoint on.*

      *The constraint is ours, not HED's. A HED placeholder definition carries
      the piecewise form fine, verified with `hedtools` against 8.4.0 rather than
      assumed:* `(Definition/Sstim-breath-period/#, (Time-interval/# s))` *used as*
      `(Def/Sstim-breath-period/7.774, Inset)` *— both valid.*

      *So this is a genuine ontology question and deliberately not answered as a
      side effect of a demonstrator: does a session timeline want to record
      parameter changes as events, or is a declarative sweep plus a generated
      trace the right model? The trace has one clear advantage — it is derived,
      so it cannot disagree with the configuration — and one clear cost: a
      consumer reading only the events table sees nothing of the modulation.
      Protected file (CLAUDE.md §3.4). Worth carrying into the HED Working Group
      thread (question 5) before minting anything.*

- [ ] Decide whether an exposure boundary should be nameable on a safety event `P3`
      *Left open on 2026-08-18 while closing the one above. A
      `sstim-v:eventSafetyLimitApplied` event now carries the parameter kind and
      the requested and delivered values, which is most of what the crosswalk
      wrongly claimed it already held. What it still cannot say is **which**
      boundary applied — `sstim-ex:ExposureLimit` individuals exist, but linking
      to one means the session module depending on exposure, which today it does
      not (`dct:requires` names core, stimulus, common, configuration). That is a
      module-coupling decision, not a term, and it is recorded honestly in the
      crosswalk meanwhile: the boundary identity is held by neither side.*

      *Half of this is now settled upstream (2026-08-20). @yarikoptic's answer on
      hed-schemas#416 is that HED should carry the factual delivered value and
      not the protective intent, so the HED side of the question is closed: the
      boundary identity is correctly absent there and the crosswalk's declared
      loss is deliberate, not a gap. What stays open is only the SSTIM side, the
      module-coupling decision above.*

- [ ] Emit the BIDS Behavioral binding of ADR 0025 decision 3 `P3`
      *Historical measurement, 2026-08-18: wrapped in
      a minimal behavioral dataset, all three demonstrator bundles validate with*
      **zero errors** *under `bids-validator` 1.15.0. One warning is unfixable —
      `CUSTOM_COLUMN_WITHOUT_DESCRIPTION` for the `HED` column, because any
      sidecar entry named `HED` crashes the validator's HED parser; that is
      question 6 to the HED Working Group. Mapping 0.5.0 later removed the
      materialised `HED` column under the reviewed sidecar design, so this is not
      the layout currently generated.*

      ***Question 6 is answered and this warning no longer exists.** Retested on
      `bids-validator` 3.0.1 (2026-08-20): a top-level `HED` sidecar key is
      illegal rather than awkward, and `CUSTOM_COLUMN_WITHOUT_DESCRIPTION` is
      gone from 3.x, so the layout then under test validated with zero errors and no
      warnings. The sentence above is kept because it is what the decision was
      taken on, but do not requote it as current. The residue was a silent
      no-validation path in the validator, fixed upstream in
      [bids-standard/bids-validator#442](https://github.com/bids-standard/bids-validator/pull/442),
      merged 2026-08-27 and re-tested on merged `main` 2026-08-28.*

      *Two of the four warnings are the wrapper's, not ours, and go away with a
      real dataset: set `HEDVersion` in `dataset_description.json` — BIDS warns
      `HED_VERSION_NOT_DEFINED` without it, and our HED version lives only in
      `bundle-manifest.json`, which a BIDS consumer does not read — and write a
      README longer than a line. Re-measured 2026-08-18 with both in place:
      zero errors, and only `CUSTOM_COLUMN_WITHOUT_DESCRIPTION` left.*

      *Not emitted, for two stated reasons. Decision 3 gates the dataset on "a
      consented research use case" and there is none. And decision 7 requires a
      published binding to pass its validator, which means on every change:
      `bids-validator` 1.15.0 is 578 packages and 672 MB, too heavy for a
      `make validate` that runs in CI on every push. The modern Deno validator is
      the likelier route — `deno run -A jsr:@bids/validator` — and would mean
      adding Deno to `flake.nix`. Start there, not from scratch.*

- [ ] Decide whether SSTIM should name software engine identity `P3`
      *Raised 2026-08-18. `sstim-v:eventEngineFallback` records that delivery
      moved between engine implementations and nothing names which. The
      crosswalk claimed the engine pair was "SSTIM-only", which was false, and
      that claim is now withdrawn rather than made true — enumerating software
      engines looks like an implementation concern that a universal standard
      should not carry, but the reproducibility argument for recording it is
      real, since two engines are not sample-identical. HED question 4 remains
      open after the 2026-08-25 review; no ontology term was added merely to make
      the projection richer. Decide deliberately.*

- [x] **Crosswalk 0.6.0: name the agent and nest the action** — **done 2026-09-04.**
      Four mappings rewritten, three gates green, two of her six deliberately not
      adopted with the reasons recorded in the map's own notes and in ADR 0025.
      `P2`
      *Raised 2026-09-02, from Kay Robbins' rewrite of the sent bundle in
      [hed-schemas#422](https://github.com/hed-standard/hed-schemas/issues/422).
      She returned `events.tsv` byte identical and changed six `HED` strings,
      every one applying the same rule: state who acted and put the act inside
      that agent's group.* `(Experiment-control, Modify, {level})` *becomes*
      `(Experiment-control, (Controller-agent, (Modify, ({level}))))`, *and the
      two playback rows gain the participant's actual button press. The full
      before and after table, the validation numbers and the reason her pause and
      resume take different group shapes are in
      [`docs/ontology/hed/kay-robbins-2026-09-02/`](docs/ontology/hed/kay-robbins-2026-09-02/README.md).*

      *Both versions validate at zero errors against 8.4.0, so no gate we own
      would have caught this. That is the point worth carrying: `hed-crosswalk`
      proves conformance, not idiom, and idiom is what an upstream reader
      corrects.*

      *Done: `eventParameterChanged`, `eventSafetyLimitApplied` and
      `eventEngineFallback` gained `Controller-agent`, and
      `eventObservationCollected` gained `Experiment-participant`. The bundles
      regenerated and `hed-crosswalk`, `hed-bundle-check` and `hed-roundtrip` all
      pass; the reverse lookup handled the nested groups without change.*

      *Two of her six were not adopted.* `Perform/Report` *is a tag extension
      raising `TAG_EXTENDED`, and `generate-hed-bundle.py` validates with
      warnings on and fails on any issue, so* `(Perform, Participant-response)`
      *carries the sense without one. And her pause and resume add the
      participant's button press, which SSTIM cannot support: it records no
      participant action, no input device and no actor for a pause, so emitting
      it would invent data. That is the open question below, not a crosswalk
      task.*

- [ ] Decide whether a participant action is an SSTIM session event `P3`
      *Raised 2026-09-02, and the deeper form of Kay Robbins' pause ruling: the
      `Pause` tag names the purpose of an action, not the action, and a pause row
      is really a participant press followed by control actions (stop the player,
      save state, show the pause display).* `sstim-v:SessionEventTypeScheme`
      *records what the delivering system observed, so the press is only implied
      by* `sstim-v:eventPlaybackPause`. *Whether that is a modelling gap or a
      deliberate scope boundary is an ontology decision. Note that the same
      thread's original question, from a third party, is precisely about who
      determined the timing of a participant action, and that
      `sstim:ParticipantEngagementMode` already answers a method-level version of
      it with three values where HED is considering two.*

- [ ] Decide what a resume restores, and whether SSTIM says it `P3`
      *Raised 2026-08-31 in Kay Robbins' direct reply, recorded in
      `.private/correspondence/2026-08-31-kay-robbins/`.
      Freezing the output is not enough to restart where a session left off: the
      player state has to be saved somewhere, and neither the record nor the
      demonstrator says what that state is, how it is stored, or what is
      displayed while paused. Distinct from the participant action question
      above, which is about who acted; this is about what was preserved.*

      *Measured 2026-09-08 against* `docs/ontology/TERM_INDEX.md`. *What exists
      is timeline accounting and not player state:* `sstim:sessionClockOffsetSeconds`
      *on the event,* `sstim:actualDurationSeconds` *and*
      `sstim:deliveredDurationSeconds` *on the instance, which is what stops a
      paused session reading as a short one.* `src/session/sessionRecorder.js`
      *implements that and no more (*`pausedAtOffset`*,* `pausedTotal`*). No term
      names a resume position, a saved player state, or a pause display.*

      *The reference application is a step further back: the Patch Studio
      transport is play and stop (*`togglePlay` *in*
      `src/ui/creator/PresetCreator.svelte`*), and stopping clears the session
      start time and live values rather than preserving them. The pause in the
      demonstrator bundle is a modelled event type that no surface in the app
      currently produces. Decide whether resume state is in scope for the session
      model before adding terms for it, because the honest current answer is that
      nothing restores anything.*

- [!] Decide the shape of generated HED definition bodies `P3`
      *Blocked on the HED Working Group, asked 2026-08-21 on
      [hed-schemas#416](https://github.com/hed-standard/hed-schemas/issues/416),
      and still unanswered after the 2026-08-25 meeting. That meeting settled
      pause/resume and the sidecar shape but recorded no ruling on definition
      bodies. The 11-event follow-up was sent on 2026-08-28, but it did not ask
      the definition-body question, which remains open on the existing thread.
      Her 2026-09-02 rewrite returned the definition bodies unedited while
      changing six event annotations around them. That is not a ruling and must
      not be read as one; it only means she did not raise them again.*

      *@VisLab's critique, which we accept: the definitions we generate are event
      codes wearing a definition's clothes.*
      `(Definition/Sstim-delivery, (Sensory-event, Experimental-stimulus, Sensory-presentation))`
      *says little the event type did not. The ontology already holds modality,
      technique, frequencies and level, so a descriptive body is generatable and
      validates against 8.4.0:*
      `(Definition/Sstim-delivery-binaural, (Sensory-event, Experimental-stimulus, Auditory-presentation, Tone, Frequency/440 Hz, Repetitive, Temporal-rate/10 Hz))`

      *The decision is which HED intends: definitions that describe the actual
      stimulus, making each dataset self describing at the cost of
      `Def/Sstim-delivery` denoting something different in every one, or
      definitions that stay stable across datasets with the varying description
      carried on the events. Our instinct is the first for whatever is constant
      within a session and the second for whatever changes during it, but that is
      a guess, and it runs into the comparability point VisLab raised. Do not
      regenerate the definitions until this is answered. Recorded in
      [ADR 0025](docs/decisions/0025-hed-bids-interoperability-crosswalk.md).*

### Ontology namespace
- [x] **Make `https://w3id.org/sstim` resolve to a release, and legible to a person** `P1`
      *[ADR 0055](docs/decisions/0055-namespace-iri-resolves-to-a-release.md),
      accepted 2026-08-29. Six items. The order below is normative: the w3id
      change comes last because it is the only production-visible step and it
      depends on both the namespace page and `latest/` already being deployed.*

      *Measured 2026-08-29 against the live routes, after the `w3c-cg` cutover.
      `Accept: text/turtle` on `/sstim` serves `sstim-namespace.ttl` built from
      the working tree, which on that date was a development line: it carried a
      `-dev` version string, `mod:status "under development"` and no
      `owl:versionIRI` at all, where the frozen snapshot of the day has one. `Accept: text/html` serves the four-door entrance, which never
      says the visitor followed a namespace IRI. Both WIDOCO (`/ontology/docs/`)
      and pyLODE (`/ontology/docs/vocab/`) answer 200 and neither is linked from
      the landing.*

      - [x] 1. Add an "About this graph" section to the graph `?` dialog
            (`src/ui/navigation/AppTopBar.svelte`, currently eight keyboard
            shortcuts and nothing else): what the graph is, that node IRIs are
            dereferenceable persistent identifiers, the namespace, how to fetch
            Turtle or JSON-LD, links to WIDOCO, pyLODE and SPARQL.
      - [x] 2. In the graph node panel, relabel the Docs row so it names its
            source ("Reference entry (WIDOCO)", "Vocabulary entry (pyLODE)") and
            add a sibling link to the Turtle module that defines the term.
            `docsUrlForIri` and the panel are
            `src/ui/graph/OntologyGraph.svelte:1532` and `:2419`. An RDF browser
            that offers HTML documentation and no RDF is the gap being closed.
      - [x] 3. Add the arrival banner, in two stages, the first rendering
            **beside the loading panel** rather than after it (Renato,
            2026-08-29: building the graph is several seconds of uninterruptible
            force layout, so the loader is exactly when the visitor needs the
            explanation). Stage one is a pure `PREFIXES` lookup and is available
            on arrival; stage two waits for the graph, because
            `resolveHashToNodeId` returns null until `allElements` is populated
            (`OntologyGraph.svelte:1440`). If the fragment does not resolve, say
            so rather than hiding the banner.
      - [x] 4. Add the `/namespace/` route: namespace and current release, the
            content negotiation table with real URLs, the IRI families that
            belong to SSTIM, links to WIDOCO, pyLODE, snapshots and the browser,
            and the same non-door fragment forward to `/graph/` that
            `src/routes/+page.svelte:111-113` already does. Not `/ontology/`,
            which collides with the static Turtle directory and WIDOCO.
      - [x] 5. Publish the newest snapshot at `latest/` and export its JSON-LD
            and RDF/XML there. `make publish-latest`, run from `pages.yml` after
            `make export`: `scripts/publish-latest-ontology.mjs` copies,
            `scripts/export-ontology.py --source-dir` exports, and a `--verify`
            pass checks the Turtle came through byte-identical.
            *Built into `dist/` only, not `static/`, which is a change from what
            the ADR first said. A committed copy can drift from the snapshot it
            claims to mirror; deriving it every build removes that failure mode
            instead of adding a `truth-audit` gate to catch it. The ADR was
            updated to match. Two guards remain because both failures are silent:
            the publish refuses if the newest snapshot and `releaseMetadata.js`
            name different versions, and the verify pass catches the export's
            catalogue concatenation drifting from `make snapshot`'s (measured
            2026-08-29: byte-identical today).*
            *Exports stay generated, never committed: `make export-check` already
            proves them isomorphic to the Turtle, so freezing them would triple
            every snapshot forever for derivable bytes. Verified 2026-08-29 that
            snapshots are Turtle only (`/ontology/0.16.0/sstim-namespace.jsonld`
            answers 404).*
      - [x] 6. Repoint the four `^$` rules in
            `docs/ecosystem/w3id/sstim/.htaccess` at `latest/` for Turtle,
            JSON-LD and RDF/XML and at `/namespace/` for HTML, update
            `scripts/w3id-negotiation.test.mjs`, run `make w3id-routes`, then one
            upstream pull request using the w3id template. A stable `latest/`
            path rather than a versioned one, so this stays a one-off and a
            release still costs no w3id PR (ADR 0053).
            ***The repository mirror, its three gates and the negotiation test are
            done. The upstream PR against `perma-id/w3id.org` is the one step
            left, and must not go up until the deploy carrying `/namespace/` and
            `latest/` is live: the rules point at both.***
            *Merged as [perma-id/w3id.org#6614](https://github.com/perma-id/w3id.org/pull/6614)
            on 2026-08-31. Measured 2026-10-05: `/sstim` answered 0.18.0, then current, as it was meant to, with its
            `owl:versionIRI`, in Turtle, JSON-LD and RDF/XML. The other
            unversioned routes did not, which is the next item.*
- [~] **Every unversioned SSTIM IRI resolves to a release** `P1`
      *[ADR 0060](docs/decisions/0060-every-unversioned-iri-resolves-to-a-release.md),
      accepted 2026-10-05. ADR 0055 fixed `/sstim` alone. Measured 2026-10-05,
      `/sstim/vocab`, `/exposure`, `/shapes`, `/ecosystem`, the other module
      routes, the profiles and the manifest all answered the development line
      (it was `0.19.0-dev`) with no `owl:versionIRI`: four of the five term namespaces dereferenced to an
      unreleased graph, through 71 targets at the top of `/ontology/`.*

      - [x] 1. Retarget the mirror's unversioned RDF and JSON rules at
            `latest/`: seventeen directives in the manifest block, and the
            retired-technique route to the vocabulary. Update the quality
            audit's pinned matrix and the negotiation test, and make
            `check-w3id-route-targets` fail on any development-line target.
            All 142 new targets (71 on each deployment) answered 200 before
            the rules changed.
      - [x] 2. One upstream pull request against `perma-id/w3id.org`
            (`ids/sstim/`), correcting the registry README in the same change.
            *Opened 2026-10-05 as
            [perma-id/w3id.org#6822](https://github.com/perma-id/w3id.org/pull/6822),
            after the w3id checker (no errors; 16 pre-existing `no-406-fallback`
            warnings) and a real-Apache before/after run of 103 requests. Note
            that upstream moved every rule set to `ids/<id>/` (their 94ed72fc),
            so the registry file is `ids/sstim/.htaccess` now. Merged by
            davidlehn at 21:36 UTC the same day.*
      - [x] 3. After the merge, verify the live matrix: every module, profile,
            catalogue and the manifest carries the release's `owl:versionIRI`
            or version. Then update the two clients' notes on the manifest
            route (`packages/sstim/src/sstim/_resolve.py`,
            `packages/sstim-js/src/resolve.js`), which describe the old
            behaviour.
            *Measured 2026-10-06: `/sstim`, `vocab`, `exposure`, `shapes`,
            `ecosystem`, `stimulus`, `kernel`, `module/exposure`,
            `profile/full` and `manifest` all redirect into `latest/` and
            declare 0.18.0. Both notes updated.*
      - [x] 4. Point `void.ttl`'s module `dcat:downloadURL` and `void:dataDump`
            at `latest/`, so each agrees with its `dcat:accessURL`.
            *Done 2026-10-06, when Renato named void.ttl: 73 URLs, all 55
            distinct ones answering 200 from `latest/` (0.18.0). The entrance's
            `NAMESPACE_CATALOGUE_TTL`, which the schema.org dataset description
            hands to crawlers, moved with them. The quality audit's subset check
            now expects `latest/`, and it rejects any download naming a
            top-level development file.*
- [x] **Move BSC's structure out of the universal namespaces** `P1`
      *[ADR 0061](docs/decisions/0061-universal-namespaces-carry-no-framework-structure.md),
      accepted 2026-10-05; the term set is in
      [Directions](docs/ontology/SSTIM_DIRECTIONS.md) §3. It was a 0.19.0 release gate:
      the release was not cut before this landed. Renato named the protected files
      on 2026-10-06, and steps 1 to 5 landed that day. Step 6 is what still
      holds the release.*

      - [x] 1. Classify every term in `sstim-patch-studio.ttl` by ADR 0061's
            rule (generic stays; one framework's or tool's moves).
            *Eighteen moved or were replaced, `hapticPattern` was deprecated
            with no replacement, and `noteCount`, `octaveSpan` and
            `cycleDuration` stayed generic. Directions §3 lists the result.*
      - [x] 2. Create the BSC framework vocabulary and its shapes under
            `/sstim/framework/bsc/`, outside the manifest, importing SSTIM; load
            it in the Workbench; teach the quality audit and term index where it
            lives.
            *`static/ontology/frameworks/bsc/bsc-vocab.ttl` and `bsc-shapes.ttl`.
            The vocabulary states `dct:requires` SSTIM rather than `owl:imports`,
            because the namespace resolves to 0.18.0, where
            `sstim:breathingPeriodInitial` has the domain
            `sstim:SessionSpecification`: imported, it would type every Martigli
            voice a session specification. Import the 0.19.0 version IRI once
            that release exists.
            *Done otherwise on 2026-10-10: `dct:requires` now names
            `https://w3id.org/sstim/0.19.0`, the earlier release the terms were built
            against. An `owl:imports` would make `validate-profile` and
            `entailment-check`, which reason over this file with the live
            modules, fetch the release over the network and mix it with the
            development line; importing needs a local catalog first.*
            The quality audit, `validate-profile`, `entailment-check`,
            `shacl-instances` and `preset-contract` load it; `void.ttl`
            describes it as a subset of the instance dataset; the term index
            points each deprecated term at its replacement.*
      - [x] 3. Deprecate each moved term with `dct:isReplacedBy`, record the
            full-equivalence exception, and add the neutral breath-guide link and
            the implementation-neutral, scoped status values.
            *`sstim:breathGuideTrack`; `DeliveryStatusScopeShape` requires the
            scope; `make shacl-adr-0061` holds five adversarial cases to their
            own rules.*
      - [x] 4. Rewrite the 22 generic definitions that carry BSC remarks
            (provenance to `skos:historyNote`; status and policy out).
            *The migration rewrote 27. The release review on 2026-10-07
            searched every current term's annotations and found five more
            definitions that depended on the catalog and the notes of 14 terms
            that recorded BSC Lab's delivery status; ADR 0061's implementation
            note lists them.*
      - [x] 5. Move the committed presets and experiments to the new terms;
            update `preset.schema.json` (`group` loses its enum),
            `src/rdf/presets.js` (GB-10) and every other file that names a moved
            term (a grep of `src/`, `scripts/`, `packages/`, `test/` and
            `static/schemas/` found fourteen more on 2026-10-05).
            *17 delivery statuses became scoped assertions. GB-10 is not
            closed by this: the presets page still requires a version and a
            band.*
      - [x] 6. Route the BSC vocabulary namespace upstream, after ADR 0060's
            pull request. *Staged in the mirror on 2026-10-06 (6952ddf) and
            submitted as
            [perma-id/w3id.org#6827](https://github.com/perma-id/w3id.org/pull/6827)
            the same day, after the deploy served both files. A browser goes to
            `/graph/?ns=bsc-v`, because the vocabulary's local names repeat the
            SSTIM terms it replaced. After the merge, measure the routes live and
            set the route contract's registry state to Live. ADR 0061's ordering:
            0.19.0 is not cut until every `dct:isReplacedBy` target
            dereferences.*
            *Merged 2026-10-09 (davidlehn). Measured 2026-10-10: twenty
            requests over every route #6827 added answered as the mirror's rules
            say, and every target served. All 32 replacement targets in the BSC
            vocabulary dereference and are described there. Five targets are
            terms first released in 0.19.0 (`sstim:breathGuideTrack` and four exposure
            values); unversioned IRIs serve the latest release, so they appear
            with 0.19.0 itself, together with the deprecations that name them.*
- [~] **Cut 0.22.0** `P1`
      *Cut 2026-12-24: tag `v0.22.0` on both remotes, the
      [GitHub release](https://github.com/w3c-cg/sstim/releases/tag/v0.22.0) on
      `w3c-cg/sstim` with the merged Turtle file. The
      open-implementations release: ADR 0073, relaxing 2 shapes and widening 1
      definition, with no term added, removed or deprecated. The `music`
      record, which the previous shapes (0.21.0) rejected, conforms to these. The line reopened as 0.23.0-dev the same day.
      The version DOI,
      [10.5281/zenodo.25621081](https://doi.org/10.5281/zenodo.25621081), was
      deposited on 2026-12-25 into the concept series, and the concept DOI
      resolves to it. The Community Group announcement, which covers 0.21.0 too,
      was posted on 2026-12-25:
      https://www.w3.org/community/sstim/2026/12/25/sstim-0-22-0-any-tool-can-be-described/
      Remaining: the date on BioPortal's row 36 (the BioPortal item above).*
- [x] **Cut 0.21.0** `P1`
      *Cut 2026-11-01, the previous release: tag `v0.21.0` on both remotes, the
      [GitHub release](https://github.com/w3c-cg/sstim/releases/tag/v0.21.0), which was published on
      `w3c-cg/sstim`, and version DOI
      [10.5281/zenodo.23868027](https://doi.org/10.5281/zenodo.23868027), which was deposited
      over the API into the concept series; the concept DOI then resolved to it. The
      follow-through release: ADRs 0067 and 0068, adding 1 property and 3
      shapes and removing or deprecating nothing. The line was reopened as
      0.22.0-dev the same day, and 0.22.0 was cut from it. BioPortal's row was corrected
      on 2026-12-13 (the BioPortal item above).*
- [x] **Cut 0.20.0** `P1`
      *Cut 2026-10-19, an earlier release: tag `v0.20.0` on both remotes, the
      [GitHub release](https://github.com/w3c-cg/sstim/releases/tag/v0.20.0), which was published on
      `w3c-cg/sstim`, and version DOI
      [10.5281/zenodo.23480076](https://doi.org/10.5281/zenodo.23480076), which was deposited
      over the API into the concept series; the concept DOI then resolved to it. The
      published-protocols release: ADRs 0063, 0064 and 0066, with ADR 0065's
      routes live. GB-05 moved to the 0.21.0 line. The line was reopened as
      0.21.0-dev the same day, and 0.21.0 was cut from it. Remaining: BioPortal's row for 0.20.0 (the
      BioPortal item above). The Community Group announcement was posted on
      2026-10-21:
      https://www.w3.org/community/sstim/2026/10/21/sstim-0-20-0-published-protocols/*
- [x] **Cut 0.19.0** `P1`
      *Cut 2026-10-10, an earlier release: tag `v0.19.0` on both remotes, its
      [GitHub release](https://github.com/w3c-cg/sstim/releases/tag/v0.19.0), which was the first on
      `w3c-cg/sstim`, and version DOI
      [10.5281/zenodo.23271908](https://doi.org/10.5281/zenodo.23271908), which was deposited
      over the API into the concept series; the concept DOI then resolved to it.
      Two gates caught defects on the way: the BioPortal bundle refused a
      history note that called the release "the 0.19.0-dev line" (fixed
      before the snapshot was committed), and the truth audit found prose
      still treating 0.18.0 as current. The line was reopened as 0.20.0-dev the
      same day. Step 4's import became a pinned `dct:requires`, for the
      reason given in the BSC vocabulary's header; the registries and the
      announcement remain.*
      *Waited on perma-id/w3id.org#6827 (step 6 above). The generic procedure is
      in [`static/ontology/README.md`](static/ontology/README.md); these are the
      steps particular to this release.*

      1. When #6827 merges, measure it live and set its route-contract rows to
         Live. It carries four changes since 2026-10-07: the BSC vocabulary and
         shapes (Turtle `200`, a browser to `?ns=bsc-v`, `406` otherwise), the
         version-IRI negotiation, the `context.jsonld` route, and named Turtle
         first on every route that offers JSON-LD or RDF/XML. Then drop the
         ontology README's "use the site copy" note.
      2. Add the approved 0.19.0 Kernel history note, dated for the cut. It was
         revised on 2026-10-07 to cover the stricter validation and the release
         review, and is kept outside the repository until then.
      3. Prepare, snapshot, validate (`make validate` and `make test`), tag,
         `make push`, publish the GitHub release from the changelog section,
         and confirm the Zenodo DOI.
      4. After the cut: the BSC vocabulary's `dct:requires <https://w3id.org/sstim>`
         was to become `owl:imports <https://w3id.org/sstim/0.19.0>`; the development
         line reopens for the next release; the registry publishers move to the
         Community Group (the item above); the Community Group announcement,
         drafted, goes out.
- [?] Decide whether the namespace IRI should serve one `owl:Ontology` header `P2`
      ***Disposition 2026-09-28: record it, change nothing yet.*** *Renato agreed.
      LOV is the only observed case, corrected by email on 2026-09-29; the module
      headers exist on purpose (the ADR 0043 modular split gives each module
      its own metadata), so removing them from what the namespace serves is not
      free. Reopen when a second harvester makes the same mistake, or before the
      next registry submission that harvests the namespace.*

      *Raised 2026-09-28, when LOV listed SSTIM with one module's IRI,
      `https://w3id.org/sstim/technique`, and another module's description,
      the stimulus module's. The file LOV stored has a single header and holds
      neither value, so the likely source is what `https://w3id.org/sstim`
      serves: the latest release's `sstim-namespace.ttl`, which was 0.18.0's then
      and carried sixteen `owl:Ontology` headers, the root and fifteen modules,
      each with its own title and description. A harvester that wants one IRI
      and one description for the vocabulary has to pick among them, and the
      LOV curator confirmed on 2026-09-29 that its loader offered her many and
      she was unsure which to choose.
      [ADR 0055](docs/decisions/0055-namespace-iri-resolves-to-a-release.md)
      settled which release the namespace serves, not how many headers it
      carries. One candidate is serving a single-header document there, as the
      published `sstim-full.owl` already is.*
- [?] Decide whether the `implementation/bsclab/` IRI family stays as it is `P2`
      ***Disposition 2026-08-27: leave it as is for now.*** *Renato decided this
      after the measurements below. Nothing changes: no IRI moves, no route is
      retargeted, no prefix is retired. What stays open is only the narrow
      question at the end, whether records minted later should use a
      Workbench-scoped path, and it does not need answering until something is
      actually minted under a new family.*

      *Raised 2026-08-25, when the citation title was renamed from BSC Lab to
      SSTIM Workbench. That rename was scoped to the public application name and
      deliberately touched no identifier, which leaves a question rather than a
      decision: the published data sits under
      `https://w3id.org/sstim/implementation/bsclab/{preset,experiment,evidence,session,annotation,component}/...`
      while the software that produces it is now presented as SSTIM Workbench.*

      *Measured 2026-08-25 with `make locate` rather than one grep, because this
      family lives in five places and no single search sees more than two of
      them:*
      - *committed instance data under `static/ontology/instances/**`, roughly
        300 `evidence` local names, 20 `experiment`, 6 `preset`, 5 `protocol`,
        4 `component`, 2 `session`;*
      - *`src/rdf/namespaces.js`, which exports seven `BSCLAB*` namespaces and
        the `bsclab`, `bsclab-preset` and `bsclab-evidence` prefixes;*
      - *live w3id routes for `/sstim/implementation/bsclab`,
        `.../component/patch-studio` and the two seed presets, live since
        2026-08-17 (PR #6561);*
      - *the live ecosystem store, which answers for these IRIs too, so this is
        published data and not merely a repository fact;*
      - ***eleven frozen snapshots**, 0.6.0 through 0.16.0, which carry
        `bsclab-evidence:...` CURIEs inside `skos:editorialNote` prose. Those
        releases are immutable. Renaming without keeping the old routes
        resolvable would strand pointers inside eleven citable releases.*

      *The default answer is **keep**, and the burden is on any argument to
      change it. CLAUDE.md §1 and the migration decision both say existing
      BSC/BSC Lab RDF identities are not mechanically renamed, and persistence
      beats prettiness: `bsclab` names the implementation that produced the
      records, which stays true after the application is presented under a new
      name. The only part genuinely worth deciding is whether records minted
      **from here on** should go under a Workbench-scoped path, which buys
      cosmetic consistency and costs two families to route, explain and keep
      resolvable forever.*

      *Do not settle this inside the origin cutover below. That change moves
      where the routes point; this one would change what the IRIs are. Doing
      both at once makes a failed redirect impossible to attribute.*

- [x] Cut the production w3id routes over from `labiosyncare.github.io` to
      `w3c-cg.github.io/sstim` — **done 2026-08-27** `P1`
      *[w3id PR #6609](https://github.com/perma-id/w3id.org/pull/6609) merged as
      `e7416b7`. Live HTML and RDF negotiation now target the W3C-CG project
      publication; the stable ontology URI, namespace, and version IRIs did not
      change. All route gates passed, the new-origin target families answered,
      and frozen manifests whose root-absolute paths require the legacy
      origin-root publication retained their explicit exceptions. The checked-in
      `.htaccess` remains the repository mirror of the upstream rules, and the
      reverse staged harness preserves the rollback proof. User origin-transition
      instructions shipped before the cutover.*

- [x] Extend the existing `https://w3id.org/sstim` namespace rules for the BSC
      framework and implementation instances under `/framework/bsc`,
      `/implementation/bsclab/{preset,session,annotation,evidence}/...`, and
      public-safe `/implementation/biosyncare/...` identity/metadata paths if
      they are ever published `P1`
      *Exact audited rules are live for the BSC framework, BSC Lab, the public
      BioSynCare application identity, and the Patch Studio component. The
      **preset and reference** routes went live 2026-08-17 in w3id PR #6561,
      after sitting prepared-but-unsubmitted through two earlier PRs — both IRI
      families answered 404 in the meantime. **Closed 2026-12-23:** evidence
      records resolve since 2026-10-15
      ([ADR 0065](docs/decisions/0065-committed-records-resolve-by-family-pattern.md)),
      annotations and users' sessions are never minted under SSTIM
      ([ADR 0074](docs/decisions/0074-users-data-is-never-minted-in-sstims-namespace.md)),
      and the only committed session is synthetic and left unrouted on purpose
      (`scripts/check-w3id-record-routes.mjs`). Versioned snapshot routes are no longer part
      of this task at all: [ADR 0053](docs/decisions/0053-wildcard-snapshot-routes.md)
      made them four patterns covering every release, cut or not.*
      *No second top-level w3id namespace. Keep room for future
      `/technique/{id}/`, `/protocol/{id}/`, `/framework/{id}/`,
      `/implementation/{id}/`, `/organization/{id}/`, and `/specialist/{id}/`
      data under SSTIM. Do not publish or route the private BioSynCare/BSC
      catalog from BSC Lab.*
- [x] Publish user transition instructions for the two published origins —
      **shipped 2026-08-27** at `/transition/` `P1`
      *`src/routes/transition/+page.svelte`, linked from Settings beside the
      export buttons and from the About page's link list. It names both
      addresses, gives the export/restore steps, separates what travels from
      what does not, and says plainly that an installed app belongs to the
      address it was installed from and no export can include it. The
      appearance-preference uncertainty below is handled without exposing it:
      the page says to set it again if it does not come across.*

      *Original note kept below. Do this before any redirect or
      archival of the old origin. Browser-stored data is keyed to the origin, so
      `labiosyncare.github.io` and `w3c-cg.github.io` hold separate copies of
      every logbook, annotation, patch, profile and preference. Nothing moves on
      its own.*
      *The data path already works and was browser-tested across both origins on
      2026-08-23: Settings exports a `bsc-lab-instance-export-1` envelope
      covering logbooks, annotations, patches, profile and preferences, and
      Settings on the other origin restores it. What is missing is a page that
      tells people to do it, and a link to that page from both sites.*
      *The installed app is a separate matter and cannot be exported. A PWA
      installation is per-origin state owned by the browser and the operating
      system: there is no web API to read it, move it, or recreate it, and
      `getInstalledRelatedApps` only reports whether one exists. So the
      instruction is to install again from the new origin and then export and
      import the data, which does carry across. Say that plainly rather than
      implying the installation follows.*
      *~~One field is not yet proven to survive: the `skin` preference.~~
      **Resolved 2026-08-27 by reading both ends rather than re-running the
      browser test.** `applyInstanceExport` writes `bsclab.skin` into the target
      storage, proven by the cross-instance round trip in
      `src/portability/instanceExport.test.js`; `initSkin` reads that key and
      `normalizeSkinId` keeps any id the build knows
      (`src/ui/theme/skins.js`). So a restored known skin is applied on the next
      load. What the 2026-08-23 browser test could not isolate was the read, not
      the write, and the read is unconditional. The one case that does normalise
      away is an id this build does not have, which is correct rather than a
      defect: the import validates that `skin` is a non-empty string, not that it
      names a skin that exists here.*
- [ ] Generate a namespace catalog for `vocab#`, and point its RDF
      representations at it `P1`
      *`/sstim/vocab` returns `sstim-vocab.ttl` alone. Corrected 2026-12-23 with
      rdflib over the 18 modules of 0.21.0: no term is missing from it (all 501
      are defined there), but the external mappings `alignments` states for 56 of
      them and the exposure links `technique-exposure` states for 39 are, and
      nothing marks the answer partial. `ecosystem#` needs no catalog: its 83
      terms are defined and described in one module. `P1` was set when terms were
      thought to be missing, so Renato may want to lower it. Ours: generate the
      catalog the way `sstim-exposure-namespace.ttl` is generated. See the
      two-defects section in
      [`docs/ontology/PUBLICATION_AND_INTERLINKING_PLAN.md`](docs/ontology/PUBLICATION_AND_INTERLINKING_PLAN.md).*
- [ ] Add local-name anchors to the generated documentation `P1`
      *WIDOCO anchors by full IRI, pyLODE by label, so no term IRI has ever
      landed on its own entry in the documentation, in any namespace. The
      browser route added on 2026-08-23 fixes this for the four namespaces that
      can use it; `shapes#` and `core-shapes#` cannot, because SHACL shapes are
      not drawable nodes. `scripts/fix-widoco-links.mjs` already post-processes
      WIDOCO output and is where the `id` aliases belong; pyLODE needs the
      equivalent. This is the real fix for the shape namespaces.*
- [x] Serve committed records as JSON-LD by content negotiation `P2`
      *Closed 2026-12-23: perma-id/w3id.org#7386 merged on 2026-12-03, and a
      preset, the BSC framework, both applications and the programme each answer
      200 as `application/ld+json` through w3id.org.*

      *Kept when [w3c-cg/sstim#14](https://github.com/w3c-cg/sstim/pull/14)
      was closed on 2026-12-02. That PR proposed a JSON catalog of the committed
      implementations in a model of its own: it had no consumer, it added a
      public contract beside the frozen API, and its three records all belong
      to the maintainer's group. Content negotiation gives JSON clients the same
      records with no new model and no new contract. No consumer has asked for
      it either, hence `P2`.*

      *Measured 2026-12-02 with `curl`: the ontology routes negotiate JSON-LD
      (`/ontology/sstim-core.jsonld` answers `application/ld+json`), and no
      record route does. `Accept: application/ld+json` on a framework,
      programme, implementation, preset or reference IRI falls back to the
      graph page, and `/ontology/instances/implementations/implementations.jsonld`
      is a 404. The scope is every committed record that resolves to Turtle
      today: the five families of
      [ADR 0065](docs/decisions/0065-committed-records-resolve-by-family-pattern.md)
      and the individually routed framework, programme and implementation
      records, never one family alone. JSON-LD only. The order is normative,
      as for the namespace work above: the w3id change comes after its targets
      are live.*

      - [x] 1. Generate each record document's JSON-LD beside its Turtle at
            build time, compacted with the published `context.jsonld`,
            verified isomorphic and never committed.
            *Done 2026-12-02: `make export-records`
            (`scripts/export-records.py`) in the Pages workflow, rehearsed by
            `make validate` as `export-records-check`, served checks in
            `smoke-static.mjs --complete`. 169 documents, 34 instance files
            and 135 record documents. Each names
            `https://w3id.org/sstim/context.jsonld`, keeps every literal's
            lexical form (RDFLib rewrote `…Z` dateTimes to `+00:00` until its
            normalization was turned off) and builds byte for byte the same.
            Cross-checked once with N3.js and `jsonld-streaming-parser`: all
            169 isomorphic to their Turtle.*
      - [x] 2. Deploy, and measure every new target live.
            *Done 2026-12-02, after the deploys of `0383ff2` (legacy origin)
            and `33f0c33` (w3c-cg): on both origins all 169 answer `200` as
            `application/ld+json`, name the context and describe their
            record, and an unknown record's `.jsonld` is a 404. RDFLib, fetching
            the context through w3id.org, read a reference, an evidence record
            and `implementations.jsonld` from the live site as graphs
            isomorphic to their live Turtle.*
      - [x] 3. Add the `application/ld+json` branches to
            `docs/ecosystem/w3id/sstim/.htaccess`, `scripts/w3id-negotiation.mjs`
            and the record-route checks.
            *Done 2026-12-02: twelve rules, an explicit Turtle rule then a
            JSON-LD rule ahead of each of the six groups' Turtle default, so a
            client naming Turtle still gets it. The negotiation model needed
            no change, since it executes the rules; its tests gained the
            JSON-LD cases. `check-w3id-record-routes.mjs` requires a JSON-LD
            document for every record, and the quality audit's exact catalog
            block expects the two new directives. On the system Apache, 4,092
            requests agree with the model, and the only changed answers are
            JSON-LD requests.*
      - [x] 4. Submit the perma-id/w3id.org PR on its current template, on the
            maintainer's go-ahead.
            *Submitted 2026-12-02 as
            [perma-id/w3id.org#7386](https://github.com/perma-id/w3id.org/pull/7386),
            on the maintainer's "can you do it all?"; upstream checker clean.
            When it merges, re-measure the JSON-LD answers at w3id.org and
            update the status rows in `docs/ecosystem/w3id/sstim/README.md`.*
      - [x] 5. Amend ADR 0065, whose table gives RDF clients Turtle only.
            *Done 2026-12-02: "Amendment 2026-12-02: JSON-LD".*
- [~] Register `sstim:` and scoped prefixes such as `bsc-fw:`,
      `bsclab-preset:`, and public-safe implementation prefixes at
      https://prefix.cc `P1`
      *`sstim:` → `https://w3id.org/sstim#` is registered. Remaining registry
      submissions are tracked in `docs/ontology/REGISTRY_SUBMISSIONS.md`.*

---

## 3. Ontology and Vocabulary

### Phase 1 validation and publication
- [~] Derive the VoID/DCAT record from the manifest `P1`
      *The release-critical half shipped in the modular release and holds in
      every release since: `void.ttl` carries one
      subset per frozen module, uses the correct Kernel and Exposure access
      endpoints, and the quality audit checks it against the frozen manifest.
      The **counts** are now generated rather than hand-edited —
      `scripts/void-counts.py` computes triples/classes/properties from the live
      modules the manifest names, and `release-prepare` writes what it returns,
      so the audit's authority and the release's numbers have one implementation
      between them. What remains hand-maintained is the **subset block**: a new
      module still needs its `void:subset` and distribution written by hand, and
      the audit catches its absence rather than the manifest supplying it.*

- [ ] **Let a record name the SSTIM release it follows** `P2`
      *Measured 2026-12-22: `sstim validate` fails a valid record that states
      `dct:conformsTo <https://w3id.org/sstim/0.21.0>` (which was then the
      latest release), listing that address as "not in this profile". Profile addresses such as
      `https://w3id.org/sstim/profile/core` fail the same way; the bare
      `https://w3id.org/sstim` passes. Both clients do it
      (`packages/sstim/src/sstim/_validate.py`,
      `packages/sstim-js/src/validate.js`), because they accept an address
      under `w3id.org/sstim` only when the profile's modules describe it.*

      *Next step: in both clients, also accept the release, profile and file
      addresses named by the manifest being checked. Instrument: one new test
      per client, in which a record naming its release and its profile passes
      and a misspelt term still fails. Adopters get it with each package's next
      release. Ours.*

- [~] `robot --strict` cannot load the closure — **diagnosed; upstream OWL API
      bug, not an SSTIM defect** `P3`
      *Investigated 2026-08-18 with a direct OWL API probe
      (`OWLOntologyLoaderConfiguration.setStrict(true)`) plus greedy subject
      minimisation, after ROBOT proved unable to surface a usable message —
      both Turtle parsers report empty error text, and the `error#ErrorN`
      counter is a parser-attempt index, not an entity count.*

      **Three independent triggers, each minimised to one subject and then
      reproduced in a six-line file containing no SSTIM content:**

      | Construct | Strict parser |
      |---|---|
      | Two or more `owl:Ontology` headers in one document | rejected — *"Expected one ontology declaration, found multiple ones"* |
      | `rdfs:domain [ owl:unionOf (…) ]`, any property type, typed bnode or not | rejected |
      | `rdfs:range [ a owl:Class ; owl:unionOf (…) ]` | rejected |
      | `rdfs:range [ owl:unionOf (…) ]` — same, without the redundant type | **accepted** |
      | plain named-class domain or range | accepted |

      *The first is an artifact of assembling the closure with `cat`; `robot
      merge` produces a single header and removes it. The other two are ordinary
      OWL: a union domain is **valid OWL 2 DL**, and ROBOT's own
      `validate-profile` — the same OWL API — confirms every closure is in the
      DL profile. **OWL API's strict parser therefore rejects what OWL API's
      profile validator accepts**, which is where the bug lives.*

      **Decision: do not contort the ontology to satisfy it.** The union domains
      on `sstim:hzMin`/`hzMax` were introduced deliberately by ADR 0052 and are
      the correct model; the union range on `sstim:hasStimulationTarget` is the
      point of that property. Dropping the redundant `a owl:Class` from the 53
      anonymous class expressions would fix one trigger of three and is not
      worth the churn on its own.

      *Practical risk is low and was over-stated when this item was filed.
      Strict mode is opt-in and rare; every default path works. Pellet/Openllet
      loads the live graph through Jena and answers `Consistent: Yes`, ROBOT's
      default parsing is non-strict, and rdflib, pySHACL and Comunica are
      unaffected. Nothing we run or publish depends on it.*

      **Remaining work is upstream, not here:** report to `owlcs/owlapi` with the
      six-line reproduction. Optionally assemble the published closure with
      `robot merge` rather than `cat`, which is defensible independently — one
      ontology header is better hygiene for any OWL consumer.

      *Probe harness kept in the ADR 0054 discussion rather than committed: a
      `pom.xml` depending on `net.sourceforge.owlapi:owlapi-distribution:4.5.29`
      and a 25-line `StrictProbe.java` that prints the Turtle parser's real
      exception. Two seconds per run versus ROBOT's eight, which is what made
      minimisation affordable.*

- [!] OLS4 listing deferred after PR #1351 closed `P2`
      *The PR closed 2026-09-17 over the shared-maintenance/community concern.
      Renato confirmed a follow-up comment asking OLS what evidence it would
      require before resubmission was posted 2026-09-25. Wait for any reply;
      revisit only after stronger shared stewardship or sustained multi-party
      review/contribution is demonstrated. The proposed `ontology_purl` bump is
      not active while this PR is closed; first recheck OLS for any live record
      before planning version updates.*

- [~] Post the ShowVoc enquiry once admitted to the VocBench group `P2`
      *Drafted at
      `.private/correspondence/2026-08-18-showvoc/enquiry.md`.
      Membership requested 2026-08-18; awaiting moderation. Must be posted by a
      human — the documented support channel is
      [`groups.google.com/g/vocbench-user`](https://groups.google.com/g/vocbench-user)
      with a `[ShowVoc]` subject prefix, and a Google Group cannot be posted to
      from tooling, unlike every other registry contact so far.*

      *It asks whether the EU Publications Office instance accepts datasets from
      outside the EU institutions, whether the in-app contribution flow is the
      route, and whether a community instance would suit better. Record the
      reply in `REGISTRY_SUBMISSIONS.md` under the ShowVoc entry — and do not
      submit anything there before the reply arrives, which is the point of
      asking.*

### Phase 1 instances
- [~] Convert cleared public references to RDF in
      `static/ontology/instances/references/` `P1`
      *Eleven public-safe records are present, plus the eight sources of the
      published protocols typed `sstim:BibliographicReference` (ADR 0064);
      expand only with source and venue review.*

- [x] Complete the four abstract-level published protocols `P1`
      *Done 2026-10-15 from PDFs the maintainers supplied (kept outside the
      repository): Galambos 1981, Ngo 2013, Lane 1998, Thaut 1996, and Wang
      2017's display and waveform.*

- [x] Decide the terms the full texts showed missing `P2`
      *Nine things the papers state that SSTIM could not: the interval between
      the stimuli of one closed-loop detection; an adaptive detection
      threshold; a trigger delay calibrated per subject; restricting
      stimulation to sleep stages; a stimulus parameter that progresses week
      by week; an absolute tempo ceiling (no steps-per-minute unit); a level
      relative to another component of the same sound; a noise spectrum's
      shape; one ear of unstated side. Decided 2026-10-16 as
      [ADR 0066](docs/decisions/0066-eight-things-the-full-texts-asked-for.md):
      eight became terms and the four records use them; a noise's spectrum
      stays in Lane 1998's editorial note until a second source needs it.*

- [x] Route committed records at w3id.org `P2`
      *Measured 2026-10-14: 145 of 161 committed record identifiers answered
      404 (every protocol, experiment and evidence record, and the eight new
      references). Repository side done the same day
      ([ADR 0065](docs/decisions/0065-committed-records-resolve-by-family-pattern.md)):
      one pattern per family in `docs/ecosystem/w3id/sstim/.htaccess`, record
      documents generated at build, and the proof in `make w3id-routes`.
      Remaining: once the Pages deploy serves `ontology/records/` and the
      per-protocol files, submit the prepared perma-id/w3id.org change (branch
      `sstim-committed-record-patterns`, upstream checker clean, tested on
      their Apache harness), and after the merge confirm a sample of each
      family live: 303 from w3id.org, 200 Turtle at the target.*
      *Done: perma-id/w3id.org#6904 merged 2026-10-15. Checked 2026-10-19
      against every record, not a sample: all 161 answer 303 from w3id.org
      and then 200, as Turtle naming the record and as the graph browser's
      page for it; an unknown protocol, reference or evidence name still
      ends in 404.*

- [ ] Native review of the labels ADRs 0063, 0064 and 0066 added `P2`
      *267 labels in Italian, Portuguese and Spanish on 89 new concepts (237
      on the 79 of ADRs 0063 and 0064, 30 on the ten of ADR 0066), written by
      the maintainers, as with the earlier vocabulary.*

- [~] Grow the public preset catalog beyond its two seeds `P2`
      *Measured 2026-09-10 against the production build: `/presets/` renders
      "2 PUBLISHED RECORDS", from `heal-theta-breathing-seed.ttl` and
      `perform-alpha-10-seed.ttl`, the only two `sstim:Preset` instances in
      `static/ontology/instances/presets/`. Door 2 on the entrance offers
      "Browse presets" as a secondary action, so a visitor who follows it
      arrives at a library of two.*

      *This is a decision before it is a task. Catalog presets are citable
      public reference data: each new record needs SHACL conformance under
      `make validate`, the same source and venue review as the references item
      above, and scientific review before publication (`CLAUDE.md` §3.4, §8).
      Authoring them is explicitly not something an agent does unprompted.*

      *The bundled Patch Studio examples do not count toward this and never
      will. They are `patch-studio-model-3` documents with no `header`, no
      group and no evidence tier, they are not published as RDF, and the bridge
      between the two models is gated by ADR 0026 (`CLAUDE.md` §4, §11). They
      shipped 2026-09-10 in `src/ui/creator/examplePatches.js` and answer the
      "somewhere to start" problem, not the catalog one.*

      *Answered 2026-09-10: grown to five, one per group. Added
      `support-smr-focus-seed` (symmetry voice, 13 Hz pulse train in SMR),
      `indulge-alpha-warmth-seed` (binaural, 190/200 Hz for a 10 Hz alpha
      difference) and `transcend-theta-drift-seed` (Martigli-binaural, breathing
      period 5→10 s over ten minutes, 180/186 Hz for a 6 Hz theta difference,
      and the only one carrying a breath guide). Registered in
      `src/rdf/loader.js`; `void.ttl` instance count 2114 → 2187. `make
      validate` green.*

      *All three are claim level C0 (descriptive) with no evidence assessment,
      because C0 sets `requiresEvidenceTierRank 0` and the alternative was
      inventing evidence chains. Their descriptions state what the configuration
      is, not what it does for a listener.*

      *Still open, and the part that needs scientific review rather than
      authoring: whether any of the five should carry an evidence assessment,
      which means citing real records under `instances/references/` and choosing
      a tier deliberately. Also whether five is enough, or whether the catalog
      should cover sub-bands and non-auditory modalities.*

### Phase 2 ontology extensions
- [ ] Let a neuromodulation device name its protocol `P2`
      *Left open by [ADR 0073](docs/decisions/0073-any-product-device-or-engine-is-an-implementation.md),
      which made any product, device or engine a
      `sstim:SensoryStimulationImplementation`. `sstim:implementsProtocol`
      takes `sstim:SensoryStimulationProtocol` values, and
      `sstim:NeuromodulationProtocol` is a `sstim:StimulationProtocol` but not
      a sensory one, so a tDCS or ECT device cannot name its protocol, and the
      class name says sensory stimulation. Widening the published range would
      remove an entailment 0.21.0 data has; ADR 0033 chose an additive property
      in the same position. Decide between an additive property and a widened
      range, and whether the class needs a neutral superclass.*
- [?] Decide whether a duration can say how it is known, and whether a stimulus
      can last until the response `P2`
      *Found 2026-12-22 while describing four visual durations from published
      studies. `sstim:valueBasis` (specified, measured, reported, modelled) is
      defined for `sstim:StimulusMagnitude` only, so a
      `sstim:channelDurationSeconds` cannot say which one applies; put on the
      channel anyway, it passes Full 0.21.0 validation unnoticed. And no value
      of `sstim:stimulusRegime` clearly fits a display that stays until the
      participant responds.*

      *Next step: none until an outside lab needs one of them, then an ADR,
      since both touch protected files (`CLAUDE.md` §3.4). The NCOR example
      (§7) also has to keep specified, delivered and measured apart, so check
      there first. Renato decides.*
- [?] Point out a delivered rate that misses the specified one `P2`
      *Found 2026-12-25 with the NCOR example (§7): a 40 Hz flicker asked of a
      60 Hz screen repeats 20 times a second. A record can state all three
      rates: the signal, `sstim-ex:displayRefreshRateHz`, and
      `sstim:channelFrequencyHz`, which is defined "as delivered". Tested with
      Full 0.22.0: signal 40 Hz, screen 60 Hz and delivered 20 Hz pass
      together, as do 40 Hz and 60 Hz with no delivered rate, and nothing points
      out the difference. Nor can a rate say how it is known, since
      `sstim:valueBasis` is defined for `sstim:StimulusMagnitude` only.*

      *Next step: after the NCOR session of 2027-01-15, decide between a notice
      in the validator, which needs no new term, and an ADR together with the
      item above, which touches protected files (`CLAUDE.md` §3.4). Renato
      decides.*
- [ ] Record recognized **named methods / schools** (Snoezelen / MSE, Tomatis,
      Bérard AIT, Ayres Sensory Integration, vibroacoustic therapy, sound baths,
      …) as a neutral, evidence-scoped catalogue `P2`
      *Gap identified 2026-07-14: SSTIM records mechanistic techniques but no
      externally-named methods/schools. Modeling options + recommendation
      (Option C: a `NamedStimulationMethod` catalogue) and a seed inventory are
      in [ADR 0030](docs/decisions/0030-named-methods-and-schools.md) (Proposed).
      Touches protected term files → needs approval; effect claims stay
      evidence-scoped per [ADR 0027](docs/decisions/0027-evidence-claim-family-and-public-claim-gate.md).*
- [~] Ecosystem agents (specialists, orgs, labs, research groups) `P2`
      *Design + governance decided in ADR 0024: neutral umbrella
      `sstim-eco:EcosystemAgent` (⊑ `prov:Agent`); reuse schema.org/ORG/FOAF +
      ROR/ORCID/Wikidata; "stakeholder"/"contributor" are relationshipType
      values, not the class; organization notify-and-honor plus
      relationship-scoped self-publication/consent for named people; instance
      IRIs at `/organization/{id}` & `/specialist/{id}`, never in the term
      space; live-only by default with a consent-gated archival tier. Real
      live-only records must be served from a mutable store outside this
      Zenodo-tracked release repository; committed fixtures remain synthetic.
      ADR 0031 and change-set F stages F1–F2 are released in
      `0.7.0`: qualified relationship/engagement, ORG membership,
      implementation responsibility, a retractable approved public projection,
      separate private-ledger validation policy, closed artifact profile, executable
      admission state, and synthetic/adversarial fixtures. F3's mutable external
      projection, optional browser loader, VoID declaration, private Firestore
      ledger, retention/removal runbook, and private-first publisher are now
      operational. The enriched F4 aggregate is live-only and atomic, with
      separate sourced or explicitly self-attested, approved person/organization
      relationships. Their w3id routes are live: on 2026-12-23
      `organization/aeterni-anima` and `specialist/renato-fabbri` answered with
      the live graph's Turtle and with the graph page. Human-readable discovery is now
      implemented in the unified Graph navigator; dedicated profile pages and
      canned competency queries remain optional. Replace the temporary
      leadership self-attestation exception with a canonical official-page or
      immutable-profile source when one is published. New organization records
      are not admitted without a verified
      curator in the same aggregate; later memberships and
      responsibilities are separately self-approved or scoped-consent. Neither
      the public aggregate nor its private history is committed here. The
      canonical sequence is Workstream 5
      of [`ECOSYSTEM_INTEGRATION.md`](docs/ecosystem/ECOSYSTEM_INTEGRATION.md#workstream-5--stakeholder-ecosystem-rdf-module-adr-0024-implementation). Session v2 is not a dependency.*
- [x] **Tranche 3 of the external alignments — applied and published 2026-09-07**
      `P2`
      *17 Wikidata rows over signal shapes, audio noise colours and study designs,
      taking the module to 110 mappings and the inbound count to 54 of 58. All to
      Wikidata: MeSH's study-design descriptors are publication types, describing
      an article rather than the design of the study it reports. Two rows avoid a
      better-matching label on purpose, `shapeNoise` taking the signal-processing
      sense and `shapeEnvelope` the waveform one. Evidence per row in
      [`ALIGNMENT_CANDIDATES.md`](docs/ontology/ALIGNMENT_CANDIDATES.md) §8. First
      tranche posted from this machine rather than pasted.*

- [x] **Tranche 2 of the external alignments — applied 2026-09-06** `P2`
      *Researched and tabled in
      [`ALIGNMENT_CANDIDATES.md`](docs/ontology/ALIGNMENT_CANDIDATES.md) §7,
      then applied on instruction. 23 rows over 16 delivery media, mostly MeSH
      physical-agent descriptors whose scope notes decide containment rather than
      leaving everything at closeMatch: MeSH Light spans visible, ultraviolet and
      infrared so it is broader than `mediumVisualLight`, and MeSH Sound is the
      audible band so `mediumAcousticEnergy` contains it. Eleven media are left
      unmapped, `mediumAirflow` being the warning: its exact-label Wikidata hit is
      airflow as a measurement, not moving air.*

      *`make alignment-verify` now reads 93 mappings, none wrong, two to review:
      `mediumAirflow` against "Air Movements" and `mediumPharmacologicalAgent`
      against "Pharmaceutical Preparations", both correct and both left flagged
      rather than special-cased. The module reaches the exposure namespace for the
      first time, so it declares that dependency and the manifest was updated to
      match. `make validate` passes.*

      *Two schemes are recommended against rather than tabled. Body placements
      should get a property to UBERON classes (`sstim-ex:atAnatomicalSite`, an
      ADR) rather than SKOS mappings, because a placement is a position category
      and not the organ. Sensory modalities stay blocked on the scheme-level
      question of whether a modality is the perception, the sense or the channel.*

- [?] Extend external alignments only when an authoritative target is verified
      and the mapping answers an interoperability need `P2`
      *An unverified Music Ontology association and the incorrect MeSH D012910
      candidate were removed in the 0.6 development pass.*

      *Measured 2026-09-05: 13 mapping triples reaching two vocabularies, on 12
      of 551 concepts and 2 of 164 classes; 3 of the 39 techniques and none of
      the neural systems, target sites or phenomena. `make alignment-verify`
      (new, network, opt-in) dereferences all 13 at the service that mints each
      identifier and reports them correct, not obsolete, not a paper about the
      subject, and provenance-dated. It is the instrument that would have caught
      the Van Halen QIDs, MeSH D012910 and SNOMED 229070002, none of which any
      offline gate can see.*

      *Tranche 1 applied 2026-09-05 on the maintainer's instruction: 57 mappings
      to MeSH descriptors, UBERON classes and Wikidata items across techniques,
      neural phenomena, neural systems and neural target sites, taking the module
      to 70 mappings over four external vocabularies. The evidence per row, the
      three predicate rules and the rejected candidates are in
      [`ALIGNMENT_CANDIDATES.md`](docs/ontology/ALIGNMENT_CANDIDATES.md).
      `make alignment-verify` dereferences all 70 with nothing wrong.*

      *Left open on purpose. `sstim-v:targetCortex` is unmapped because UBERON's
      "cortex" is any organ's outer layer while the intended sense is probably
      cerebral, and the definition, "cortical tissue as a stimulation target",
      does not exclude cerebellar cortex: a definition decision in a protected
      file, not a mapping one. `sstim-v:techUltrasoundNeuromod` is unmapped
      because MeSH Ultrasonic Therapy and Wikidata's high-intensity focused
      ultrasound are both ablative. A second tranche could take delivery media,
      body placements and the six sensory modalities, the last of which needs a
      scheme-level decision first, since mapping them to the same anatomical
      classes as the neural systems would say the wrong thing.*

### Wikidata contribution

*Staged plan with per-stage gates:
[`docs/ontology/WIKIDATA_CONTRIBUTION.md`](docs/ontology/WIKIDATA_CONTRIBUTION.md).
Stage 0 (labels and references on existing items) has no gate and can continue
at any time. Stages 1 and 2, the ontology item and the links from every mapped
item, were done on 2026-09-06 and 2026-09-07. Stages 3 to 5 (items for named
methods, items for BSC techniques, a property) stay gated.*

- [x] Create one Wikidata item for the released SSTIM ontology — **done
      2026-09-06: [`Q141325360`](https://www.wikidata.org/wiki/Q141325360)** `P1`
      *Generated by `make wikidata-statements` from `sstim-core.ttl` and
      `void.ttl`, checked against `wbsearchentities` for a pre-existing item,
      pasted into QuickStatements under the named account. All eight claims read
      back through the API.*
- [x] Add reciprocal Wikidata mappings only for released terms whose identifiers
      and equivalence have been checked against the live authoritative record —
      **29 published 2026-09-06** `P1`
      *`make wikidata-inbound` read 0 of 32 on 2026-09-05, 29 of 32 on 2026-09-06
      and **58 of 58 on 2026-09-07**, every mapped item pointing back. Each statement is `P2888` with a `P4390` relation qualifier,
      broad and narrow inverted because containment reads the other way round
      from the Wikidata side, referenced to the ontology item, the namespace
      document and the retrieval date. The six `relatedMatch` rows were held back until
      2026-09-07 and then released on the maintainer's call; they carry P4390 =
      related match, so the weaker reading is legible rather than implied.
      `--include-related` stays off by default, so the next tranche asks again.*

      *That pass also found three techniques with no Wikidata concept item at all
      (tACS, photic driving, rhythmic auditory stimulation), which is stage 3
      work rather than a mapping.*
- [~] Extend `skos:altLabel` coverage — **53 aliases on 39 concepts as of
      2026-09-07**, up from 16 on 9, all English `P2`
      *37 aliases across 30 concepts added on 2026-09-07 on the maintainer's instruction: acronyms nothing
      resolved (tDCS, tACS, rTMS, DBS, VNS, ECT, ASMR, RAS, LIFU, AVE, CLAS, RCT,
      ANS), the plain names the preferred labels bury, and the `systemAutonomic`
      label divergence the alignment work exposed. Proposal and the rejected
      candidates: `~/sstim-drafts/altlabel-proposal.md`. Still partial by design:
      most of the 645 concepts have no alias worth writing, and non-English
      aliases wait for the same native reviewer as the labels.*
      *Raised 2026-08-01 while checking how Wikidata's term fields map to RDF.
      Wikidata emits a label as `rdfs:label` + `skos:prefLabel` + `schema:name`,
      and an alias as `skos:altLabel`. SSTIM and Wikidata therefore agree exactly
      on `skos:prefLabel`, which makes them directly comparable. Reconciliation
      and entity-linking tools (OpenRefine, Wikidata search, generic matchers)
      resolve strings against prefLabel *and* altLabel, so for all but eight
      concepts a match succeeds only on the exact prefLabel in one of the four
      languages.
      Nothing resolves "isochronic tones" to `techIsochronicTones` ("Isochronic
      Tone Stimulation"), "monaural beats" to `techMonauralBeats`, or "gated
      pulse train" to either. This is a usability gap for other people's tooling,
      and it is the cheap half of interoperability. Protected file (CLAUDE.md
      §3.4): needs explicit instruction and per-term review.*

      *Restated 2026-08-18 after measuring it. This said "currently **zero**" and
      "**no `skos:altLabel` at all**" from 2026-08-01 until then, and by then it
      was false in this repository's own accepted record:
      [ADR 0049](docs/decisions/0049-neural-oscillations-and-frequency-ambits.md)
      added the oscillation aliases on 2026-08-15 and says in its own text that
      it "begins closing the `skos:altLabel` gap". Six oscillation concepts carry
      "alpha rhythm" / "alpha waves" and their siblings, and `audioNoiseBrownRed`
      and `audioNoiseVioletPurple` carry noise-colour aliases. So "alpha rhythm"
      does now resolve, which is why that example left the list above. A
      sixteenth alias, "Patch" on `sstim:Preset`, is on an OWL class rather than
      a concept, which is why `make language-coverage` reports fifteen: it counts
      concepts in schemes. Both numbers are right about different questions —
      name which one you mean. The claim had propagated into
      `CURRENT_STATE.md`, `IMPROVEMENT_PLAN.md` and `REGISTRY_SUBMISSIONS.md`,
      the last of which was about to declare an empty synonym field to a
      registry — and all three of those sentences were written on 2026-08-18,
      three days after the aliases landed and in the same days' work as §3.6
      itself. `make language-coverage` now reports the count, so the number has a
      command behind it rather than a memory.*
- [?] Create items for project-specific techniques only after independent
      published sources establish notability `P2`
- [?] Edit related Wikipedia articles only after independent sources support
      the contribution; do not use Wikipedia to establish SSTIM notability `P2`

---

## 4. Software — Phase 1 (BSC Lab v0.1 Knowledge Browser)

Do not start these until all Phase 0 documents are committed.

### Project scaffold
- [ ] Configure Svelte 5 MCP server for AI tooling `P1`
      `npx @sveltejs/mcp` — add to `.cursor/mcp.json`
- [x] Configure Vite/SvelteKit runtime headers and future PWA/WASM plugins `P1`
      *COOP/COEP are in `vite.config.js` and `static/_headers`. The PWA layer and
      the WASM engine shipped without a Vite plugin, so none is needed.*

### RDF layer
- [–] `src/rdf/store.js` — **absorbed into `loader.js`**, which already exports
      `parseIntoStore`, `loadMerged` and `mergeStores`. A separate module would
      add an indirection with no second caller.
- [ ] `src/rdf/validate.js` — rdf-validate-shacl in browser `P1`
- [~] `src/rdf/annotations/AnnotationStore.js` — named graph per node,
      Firebase Auth/Firestore persistence `P1`
      *Both stores exist: Firestore for an account, and this device without one
      (`localAnnotationStore.js`, in the browser's local storage). Both can
      write Turtle through `serialize()`, but no screen calls it, so a reader
      takes annotations out only as JSON, in the Settings export. Left: that
      screen.*

### UI — Preset browser
- [x] `src/routes/presets/+page.svelte` — SPARQL query for all presets,
      filter by group / frequency band / evidence tier `P1`
      *A library of cards with search, sorting and the three filters, over the
      committed public presets.*
- [x] `src/ui/browser/ProtocolCard.js` — display preset metadata,
      voice architecture summary, evidence tier badge `P1`
      *Shipped inside the presets page rather than as this component: each card
      shows the group, target band, voice model, breath guide and cautions.*
- [x] `src/ui/browser/EvidencePanel.js` — show evidence chain:
      preset → claims → references → public-safe flag `P1`
      *Shipped inside the same card: the assessment's tier and direction, its
      sources, and the public claim level.*

### UI — Ontology graph
- [ ] `src/ui/graph/EvidenceChainView.js` — force-directed graph of
      a single preset's evidence chain `P1`

### UI — Annotation
- [ ] Install CodeMirror 6 with Turtle syntax support `P1`
      `npm install @codemirror/view @codemirror/state codemirror-lang-turtle`
- [~] `src/ui/annotation/AnnotationPanel.svelte` — text editor in ontology
      detail panel, target node selector, save to AnnotationStore `P1`
      *Basic textarea UI exists. CodeMirror Turtle editor remains pending.*

### UI — SPARQL interface
- [~] SPARQL route — textarea editor, lazy-loads Comunica, executes SELECT query `P1`
      *Dedicated CodeMirror component still pending.*
- [~] `src/ui/sparql/ResultsView.js` — render bindings as table,
      CONSTRUCT results as graph `P1`
      *The page itself shows SELECT results as a table and copies them as TSV.
      Left: CONSTRUCT, which it refuses with an explanation.*

### Deployment
- [ ] Optional Netlify/custom-domain deployment: `lab.biosyncare.com`
      (CNAME at Keliweb) `P2`
      *Deferred until BSC Lab needs COOP/COEP headers for WASM threading,
      server-side APIs, or custom-domain product positioning.*

---

## 5. Software — Phase 2 (BSC Lab v0.2 Stimulation Player)

**Do not start until Phase 1 is complete and deployed.**

### UI — Public entrance (`/` + `/graph`)
**Shipped 2026-07-18.** Spec: [`docs/technical/PUBLIC_ENTRANCE.md`](docs/technical/PUBLIC_ENTRANCE.md).
- [ ] Create the four GitHub labels the issue templates name `P3`
      *`protocol-proposal`, `vocabulary`, `term-proposal` and `use-case`. None
      exists on `w3c-cg/sstim` (`gh label list -R w3c-cg/sstim`, 2026-12-22: the
      nine defaults), so an issue opened from those templates carries no label.
      Next step: `gh label create` for each, on Renato's OK, because it
      changes live repository settings. Instrument: the same list shows all
      four.*

### Engine interfaces and implementations
- [–] `src/engines/audio/ToneJsEngine.js` — **abandoned.** Four engines already
      exercise the interface; a Tone.js wrapper adds a dependency without
      proving anything the WASM engine does not.
- [ ] `src/engines/visual/IVisualEngine.js` `P2`
- [ ] `src/engines/visual/PixiJSEngine.js` — PixiJS v8, WebGPU/WebGL `P2`
- [ ] `src/engines/visual/CSSEngine.js` — CSS animations fallback `P2`
- [ ] `src/engines/haptic/IHapticEngine.js` `P2`
- [ ] `src/engines/haptic/VibrationApiEngine.js` `P2`
- [ ] `src/engines/haptic/NullHapticEngine.js` — silent fallback `P2`

### Core orchestration
- [ ] `src/core/MasterClock.js` — wraps AudioContext.currentTime,
      provides `now()`, `scheduleAt(t, fn)` `P2`
- [ ] `src/core/SessionScheduler.js` — Web Worker, 25ms lookahead,
      posts timing state to main thread `P2`
- [ ] `src/core/StimulationOrchestrator.js` — wires audio + visual +
      haptic engines via interfaces only `P2`
- [ ] `src/core/ProtocolRunner.js` — maps preset JSON to engine calls `P2`
- [~] Session recording — the **contract and recorder shipped 2026-08-13** as
      `src/session/` (schema, `openSession()`, RDF projection with generated loss
      accounting, four golden cases, `make session-contract`). It records against
      the engine timing context and produces a validated bundle. What is still
      missing is the *caller*: nothing in the app opens a session yet, because
      that needs the preset player below. Not `src/core/SessionRecorder.js` — the
      recorder holds no storage and is not part of the orchestrator. `P2`

### UI — Player
- [ ] `src/ui/player/SessionPlayer.js` — play/pause/stop/seek,
      duration display, live parameter readout `P2`
- [ ] `src/ui/player/EngineSelector.js` — switch audio/visual engine
      live during session (key research feature) `P2`
- [ ] `src/ui/player/ParameterDisplay.js` — real-time frequency,
      breathing period, entrainment target display `P2`

### UI — Patch Studio (`src/ui/creator/`)
The real-time audiovisual designer shipped ahead of schedule (see Current Focus,
May 2026). Spec: [`docs/technical/PATCH_STUDIO.md`](docs/technical/PATCH_STUDIO.md).
The improvement backlog below is grounded in that spec's §11 and gated by
[ADR 0026](docs/decisions/0026-patch-studio-catalog-bridge.md).


**Mandatory Sensory Field integration (highest priority — ADR 0046)**
- [ ] Extract the Studio runtime/controller lifecycle from `PresetCreator.svelte`
      without creating a second clock, transport, store, or safety authority `P2`
- [ ] Prove exact legacy behavior and saved-state lifecycle parity across all four
      adapters, especially marker trajectory and one-sided depth clamping,
      offline/static routing, and repeated import/acknowledge/accept/decline flows `P2`
- [ ] Derive configuration and one unified delivered-state `ExposureProfile`
      from canonical tracks, then run real producer-adjacent SHACL validation;
      do not treat loss reporting as conformance `P2`
- [ ] Pass the integration acceptance matrix (build/check/tests, focused model,
      adapter and projection suites, keyboard/accessibility, safety, visual/audio
      fidelity, direct-route/static-host, persistence and lifecycle gates) `P2`
- [ ] Deprecate and remove the duplicate Field runtime/persistence only after the
      compatibility window and the preceding fidelity/lifecycle gates pass `P2`

**Optional catalog compatibility (after the merge and neutrality decision gate —
PATCH_STUDIO.md §11.1, ADR 0026)**
- [ ] Define the generic export-adapter result and reconcile a version-pinned BSC
      catalog contract; proceed only under
      [`PATCH_STUDIO_CONFORMANCE_AND_NEUTRALITY.md`](docs/ecosystem/PATCH_STUDIO_CONFORMANCE_AND_NEUTRALITY.md)
      `P2`
- [ ] `src/ui/creator/patchToBscCatalogPreset.js` — convert the declared mappable
      subset of a patch (`BinauralBeat→Binaural`,
      `Permutation`+`IsochronicTone→Symmetry`, breathing `LFO`-modulated
      carrier→`Martigli`/`Martigli-Binaural`) to catalog `header`+`voices`;
      report blocked/transformed/unsupported tracks, never silently drop `P2`
- [ ] Metadata-authoring panel for the required `header` fields
      (`group`, `targetBand`, `evidenceTier`, `cautionTags`, multilingual
      `desc*`/`med2*`/`techDesc*`, `headphonesMode`, …); no auto-derived
      evidence/claims (`CLAUDE.md` §3.5) `P2`
- [ ] Write a JSON Schema for the BSC catalog format (`header` and `voices`,
      `docs/technical/PRESET_FORMAT.md`), validate locally, obtain
      version-pinned BioSynCare consumer-contract acceptance, then, under
      separate public-data approval, emit any BSC Lab reference preset/RDF
      instance; private catalog data stays outside this repository `P2`
      *Not `static/schemas/preset.schema.json`, which exists: that one is
      SSTIM's own preset contract (ADR 0051) and rejects catalog JSON.*

**Decompose the monolith (PATCH_STUDIO.md §11.2)**
- [~] Extract `src/ui/creator/patchTransport.js` (engine lifecycle + `rafTick`,
      preserving the `AudioContext.currentTime` clock authority); required by
      integration Milestone 1 `P2`
      *Engine lifecycle and voice scheduling extracted 2026-09-10, with a
      getter-based host seam so the runes stay reactive across the module
      boundary. Every scheduling read of the authoritative clock is now in that
      one file. Audio parity measured before and after through an analyser on
      the real destination: five synthesised cases bit-identical on peak,
      within 0.7% on RMS; the sample-playing case varies that much by itself.*

      *`rafTick` was measured 2026-09-10 and should NOT move into
      patchTransport.js: 158 lines over twelve pieces of reactive state with
      eleven writes, plus nine component-local helpers that exist only to inject
      reactive reads. A seam for it needs ~21 members and relocates the coupling
      rather than reducing it. PATCH_STUDIO.md §11.2 has been corrected.*

      *Instead, the pure per-frame computations came out into
      `src/ui/creator/patchFrame.js` (control-signal dispatch, visual phase
      advance and its photosensitivity cap), following the rule every other
      extraction here obeys. What is left in `rafTick` is stateful
      orchestration: two-pass tempo evaluation, modulation write-out,
      BinauralBeat virtual params, control-preview alignment. Shrinking that
      further means moving state ownership, which is a rewrite and needs its own
      decision.*
- [~] Shared visual composition and the reusable `SceneStage` path now render the
      Field-derived track types with vector blend, first-spatial-position
      topology, and clock-gated/8-fps SIRDS behavior; a renderer registry and the
      remaining runtime extraction are still open `P2`
- [ ] Split out Patch Studio subcomponents (cloud menu, help overlay,
      semantic-info panel, mix stage, track card) `P2`

### RDF pipeline
- [ ] `src/rdf/export.js` — optionally generate a public BSC Lab preset JSON
      bundle for the local player `P2`
- [ ] CI pipeline step: validate all public ontology instances → export BSC Lab
      runtime JSON if enabled `P2`

### PWA
- [x] Service worker: cache preset JSONs, ontology TTL files,
      app assets for offline use `P2`
      *`src/service-worker.js` (ADR 0009): the app is stored on install, and the
      ontology files and audio clips on first use.*
- [ ] Offline indicator in UI `P2`

---

## 6. Software — Phase 3 (Evidence Infrastructure)

**Do not start until Phase 2 is complete and W3C CG is active.**

- [ ] GDPR/LGPD-compliant user consent flow for session data
      collection `P3`
      *Note: must clearly state: what is collected, why, how stored,
      right to delete. Separate consent from app usage consent.*
- [ ] Post-session self-report: affect (1–5), focus (1–5), free-text
      note, stored with session record `P3`
- [ ] Session data download: user can export their own history as JSON
      and RDF `P3`
- [ ] Correlation view: SPARQL query across session history showing
      preset group vs. self-report patterns `P3`
- [ ] WASM audio engine: Rust → WASM Martigli and Symmetry processors
      *Note: requires wasm-pack, Rust toolchain, nightly for atomics.
      SharedArrayBuffer ring buffer pattern.* `P3`
- [ ] Expanded annotation: multi-user named graphs with server-side sync;
      backend technology TBD in Phase 3. Firebase Auth is the leading
      candidate for login if private/cross-device state becomes necessary;
      evaluate Firestore or another sync backend at that point. `P3`

---

## 7. Community and Ecosystem

### Immediate — before any public launch
*The contributor agreement with Riccardo Berti, the most time-sensitive legal
task, is in §2 (Copyright registration).*

- [ ] Role confirmation with Eva Castilho (Æterni Anima member; Head of
      Communication and Marketing, BioSynCare) `P0`
      *Notified 2026-07-18 with a request to review the knowledge graph
      entry before it is marked approved. The BioSynCare role was
      re-proposed 2026-10-08 as a contributor relationship to the
      application; the July record targeted an organization record
      retired on 2026-07-20.*

- [ ] Notify the first ecosystem batch (five companies, three laboratories,
      live 2026-10-08 as sensory stimulation ecosystem contributors, ADR 0062)
      and invite each to review its record `P1`
      *A notification to an approved organization is a private ledger event
      (the public record keeps its approval), written by hand for now;
      `scripts/sstim-ecosystem-stage.py` stages new records only. Enrich one at
      a time with technique targets and specific roles. Next candidates come
      from the [stakeholder directory](https://w3c-cg.github.io/sstim/ecosystem/directory/).*

      *One company told, 2026-12-26 UTC, in the same message as the next item
      (who: `.private/correspondence/2026-12-25-independent-records/`). Left
      for it, in one live publish that Renato approves: the ledger event, and
      its description, which says "low-frequency" where the company's own
      pages, read 2026-12-25, do not. The committed directory entry is already
      corrected.*

      *All eight records were compared with the organizations' own sites on
      2026-12-30. The same live publish should also correct three more: the
      Toronto collaboratory "developed Neurologic Music Therapy and rhythmic
      auditory stimulation" (it opened in 2012, after that work), Cognito is
      "in clinical trials" (ClinicalTrials.gov NCT05637801 is completed), and
      Neuromod Devices links to its product's site instead of its own. The
      directory entries are corrected. A second company was told on 2026-12-30
      UTC. The live publish with all four corrections went out on 2026-12-31
      (audit document admission-2ba5eb8e8ee4dde3915c8dceb4006d50), and the
      other six organizations were told the same day, so all eight have been
      asked to correct or remove their entry. Left: the eight private ledger
      events, written with the next live publish that changes the public
      graph; and any answer (instrument: the mailbox renato@junto.space,
      Claude Code reads it; one reminder at most, not before 2027-01-20).*

- [ ] Hear from the authors of the nine published protocols `P2`
      *Five of the nine records were corrected on 2026-12-30
      (`docs/DELIVERED.md` §3). Authors of three of the other four were asked
      one question each that day; one address refused the message, its
      co-author's did not. The authors of the corrected records were asked on
      2026-12-31, once the pages were live; one more letter waits for an
      earlier answer (who:
      `.private/correspondence/2026-12-30-protocol-authors/`). Next: an answer
      goes into the record with its date. Claude Code reads the replies; one
      reminder at most, not before 2027-01-20.*

- [~] Publish the first independently owned implementation records `P2`
      *Procedure and register: `docs/ecosystem/IMPLEMENTATION_PUBLICATION.md`.
      Draft an identity record for a product of an independently owned
      organization already in the live graph (the first ecosystem batch above
      is the obvious source) and ask the company to review it; publish once one
      has. `music` was published alone on 2026-12-19, at its owner's
      instruction, as an exception the procedure records; every further
      affiliated record waits for this batch. One w3id.org pull request per
      batch. Once independent implementations are published, give the first
      one a product profile (ADR 0075,
      `docs/ecosystem/PRODUCT_PROFILES.md`) and consider featuring it on
      `/ecosystem/showcase/` in BioSynCare's place, so the worked example is
      no longer the maintainer's own product.*

      *Two owners were asked on 2026-12-26 UTC to approve the exact text of an
      identity record, and a third company agreed on 2026-12-22 to check a free
      draft made from its public documentation, which we owe it (ours to draft;
      Renato approves the sending). Who, when and the exact texts:
      `.private/correspondence/2026-12-25-independent-records/`. Instrument for
      an answer: the mailbox renato@junto.space. No answer by 2027-01-15: one
      short reminder, then stop. When one approves: fill the register, then
      Renato says "modify implementations.ttl".*

- [ ] Product profiles: follow-ups from the 2026-12-16 showcase (ADR 0075) `P2`
      *Procedure and capability matrix: `docs/ecosystem/PRODUCT_PROFILES.md`.*
      - *Owner review of BioSynCare's profile: Renato, as the owner, reviews
        the exact text of `src/ui/ecosystem/productProfiles.js` and the page
        `/implementation/biosyncare/`; then set `review.state` to `reviewed`
        and record the self review in IMPLEMENTATION_PUBLICATION.md's
        register. Instrument: the "What has been checked" ladder reads "Yes"
        for owner information.*
      - *Re-read BioSynCare's quoted pages after each BioSynCare site release
        and update `checked`: every `source` must still answer 200 and still
        contain its quote (`curl -s` the page and grep the quote).*
      - *Re-record the SSTIM Reference calls after each SSTIM release with
        `node scripts/record-reference-calls.mjs`, and re-run the code examples
        to update the profile's `exampleOutputs` in `productProfiles.js`.*
      - *Done 2026-12-17: the implementation IRIs' HTML opens
        `/implementation/{id}/` (perma-id/w3id.org#7564), checked live
        2026-12-22 for `biosyncare` and `bsclab`, and 2026-12-25 for `ttm-music`
        (perma-id/w3id.org#7665).*
      - *Directory search is live (ADR 0076, 2026-12-17; endpoint 0.4.0, live
        smoke passes, MCP Registry hosted entry published the same day).
        Plugins: ChatGPT 0.3.0 submitted for review 2026-12-17 (five tools
        scanned, no findings); Claude 0.3.1 (`c110571`) published the same
        day. Left: OpenAI's review decision (instrument: the public directory
        page's data names 0.3.0); and, within the hour the portal allows the
        catalog, Renato confirming the Claude listing shows the short
        description in `plugin.json` (the public plugin page needs his
        sign-in). Record both in the submission records.*
      - *Give the `@sstim/mcp` stdio package the same directory search, from
        the same feed, at its next release (npm, Renato's two-factor approval).*
      - *Browser calls to SSTIM Reference: the endpoint refuses a foreign
        `Origin` on purpose (403, `mcp.mjs`) and answers OPTIONS with 405, so
        the showcase shows recorded calls. Changing that is a decision about
        the hosted boundary (CLAUDE.md §2), not a fix.*

### Phase 1 community tasks
- [ ] Personal message to each named partner (not mass email) with
      the specific ask: advisory board, and joining the W3C Community
      Group. Partners to contact:
  - [ ] Marco Fracasso (MD, Italy) `P1`
  - [ ] Rafael Reinhart (MD, Brazil, endocrinologist) `P1`
  - [ ] Theo F. Marins (PhD, neuroscience, Austria) `P1`
  - [ ] Prof. Olimpia Pino (University of Parma) `P1`
  - [ ] IPRJ/UERJ institutional contact `P1`
  - [ ] Junto Innovation Hub institutional contact `P1`
- [ ] Ask Juliana Braga de Salles Andrade (PhD) formally about
      scientific advisory role — named on website `P1`
      *Also ask: her mechanism hypothesis for the facilitation of
      dedication effect (OCD/neuroimaging perspective)*
- [ ] Add scientific advisory board section to `biosyncare.com` `P1`
- [ ] Publish first web article: "How sensory stimulation facilitates
      dedicated work" on biosyncare.com — personal, specific, honest
      about mechanism uncertainty `P1`

### W3C Community Group
- [ ] Ratify the charter with participants `P1`
- [ ] Announce CG on relevant mailing lists and forums `P1`
- [ ] First CG meeting: agree on scope, initial vocabulary items,
      contribution process `P2`
- [~] First CG report: draft vocabulary specification for sensory
      stimulation modalities and protocol types `P2`
      *Registered as a Draft report on 2026-09-07 (the "Publish a W3C
      Community Group report" item above); a Final report is still open.
      This becomes the seed content for a future W3C Working Group
      if traction develops*

### Phase 1-2 community
- [ ] GitHub Discussions enabled on BSC Lab repo: initial threads
      on frequency band taxonomy, evidence tier definitions `P1`
- [ ] Post introductory thread in r/neuroscience and r/meditation
      describing BSC Lab (not commercial — research focus) `P1`
- [ ] Post in relevant Facebook groups (mindfulness, neuroscience,
      binaural beats communities) `P1`
- [ ] LinkedIn post from Renato's profile about BSC Lab launch `P1`
- [ ] Email to ISNR (International Society for Neurotherapy and
      Research) about BSC ontology and open platform `P2`
- [ ] Reach out to University of Modena (UNIMORE) or University of
      Bologna neuroscience department about BSC Lab — local proximity `P2`
- [ ] Contact Mind & Life Institute about BSC Lab alignment with
      contemplative neuroscience `P3`

### Ecosystem integration & events
> Targets, asks, consent status, the 90-day sequence, and KPIs live in
> [`docs/ecosystem/OUTREACH_TARGETS.md`](docs/ecosystem/OUTREACH_TARGETS.md) and
> [`docs/ecosystem/ECOSYSTEM_INTEGRATION.md`](docs/ecosystem/ECOSYSTEM_INTEGRATION.md).
- [ ] **Answer the reviewers of three outside pull requests** `P1`
      Opened 2026-12-30: txus/farfield#7 (`sstim` package in use),
      sylvchev/dataset-ssvep-exoskeleton#2 (SSTIM data) and
      biocontext-ai/registry#102 (a listing). *Instrument:* `gh pr view <n> -R
      <repo> --comments`. *Who acts:* Claude Code answers; no reminder before
      2027-01-20. On a merge, move the row from §5 to §3 or §2 of
      `docs/ecosystem/SSTIM_PRESENCE.md` and record it in `ADOPTION.md`,
      keeping use, data and listings apart.
- [ ] **Check that `web-audio-api`'s next release carries the SSTIM identifiers** `P3`
      Its catalog has used them since 2026-12-31 (audiojs/web-audio-api#106,
      `docs/ecosystem/USAGE_SIGNALS.md` §7); npm's newest version, 1.6.0,
      predates them. *Instrument:* `npm view web-audio-api version`, then
      `examples/catalog.js` in the package. *Next step:* at the first version
      after 1.6.0, add the result to that section. *Who acts:* Claude Code;
      nothing to ask the project.
- [ ] **Run the HED event bundles through the next HED validators** `P2`
      The public `hed-tests` changelog lists many new cases as unreleased, so
      validators that follow them should come. Today's are `hedtools` 1.3.0
      (PyPI) and `hed-validator` 4.2.0 (npm), read 2027-01-01.
      *Next step:* at the first newer release, run the three fixtures in
      `test/fixtures/hed-bundle*` through both, in a separate environment first
      (the flake pins `hedtools`), and report any difference to the HED group.
      *Instrument:* `https://pypi.org/pypi/hedtools/json` and `npm view
      hed-validator version`. *Who acts:* Claude Code; Renato approves the message.
- [ ] **Say what farfield's export could not** `P2`
      Writing txus/farfield#7 met four things its sessions state and the
      `sstim` package's `Stimulus` cannot: when a channel starts within the
      stimulus, a level relative to the mix, a movement of the sound made by
      interaural phase (its SAM groups, with no rendering mechanism for it),
      and crossfeed between the ears. *Next step:* check each against
      `TERM_INDEX.md` for a term the builder merely leaves out, then propose
      what is left. *Who acts:* Claude Code drafts, Renato decides on terms.
      *2027-01-01:* the exporter now lives in `ttm/sstim-exchange`
      (`adapters/farfield`) and was run on farfield of 31 December: 22 of 30
      presets export, and 8 are refused (SAM, rotation, placement). It also
      refuses carrier frequency modulation, which farfield added that day and no
      preset uses yet. SSTIM has `sstim-v:mechanismFrequencyModulation`, so only
      the exporter would change once a preset needs it.
- [–] **Brain Innovation Days 2026 (Brussels, 18–19 Nov)** — dropped
      2026-09-15 `P1`
      *Kept so it is not re-proposed. Both dates passed with the item open: the
      1 September deadline, then the 15 September extension, which was the
      maintainer's report and was never confirmed on the organiser's site. The
      failure was not the date. An item can carry a deadline, a P1 tag and the
      word Immediate and still have no working step in it, and this one had
      none from the day it was written.*

- [ ] **Send the outreach that is already written** `P1`
      *On 2026-12-23 seven of the eleven target rows in
      [`OUTREACH_TARGETS.md`](docs/ecosystem/OUTREACH_TARGETS.md) read
      `not-contacted`; HED is engaged, NCOR in dialogue, Clust-ER contacted and
      one event dropped. The outreach since 2026-09-19 went to others, and by
      2026-11-27 had brought no outside data. HED is the entire evidence
      base: it drew three maintainer replies
      inside 48 hours, a meeting on 2026-08-25, and a merged upstream fix in
      another project's repository. The templates, the on-ramp, the starter set
      and both clients all exist, so nothing about the artifacts explains the
      silence.*

      *Send them one at a time rather than as a batch, and pace them: the
      2026-09-08 Bioregistry exchange is the standing reminder not to fire a
      prepared message seconds after a maintainer answers. Lead with the ask
      [`ADOPTION.md`](docs/ecosystem/ADOPTION.md) §6 identifies as the cheapest,
      which puts the labour on us: nominate a protocol and we will encode it.*

- [~] **Worked example for NCOR's BFO/CCO office hours** `P1`
      *Invited 2026-12-14 (row in
      [`OUTREACH_TARGETS.md`](docs/ecosystem/OUTREACH_TARGETS.md); the
      thread is in `.private/correspondence/2026-12-14-ncor/`). Wanted: one
      concrete case in which the specified stimulus, the stimulus actually
      delivered and the recorded measurements diverge; the relation between
      the stimulation process and the resulting signal; and the measurement
      process kept apart from the information it produces. Send a
      preliminary diagram or formalization ahead, so the session can judge
      how much existing BFO/CCO covers.*

      *Chosen 2026-12-25, in `~/sstim-drafts/2026-12-26-ncor-office-hours/`:
      a 40 Hz sinusoidal flicker asked of a 60 Hz screen. The light repeats 20
      times a second, and a camera taking 30 pictures a second records 10
      (calculated, not measured). The published neighbour is the encoded Wang
      2017 speller. Modelled with CCO 2.2 and checked with HermiT: linking the
      specification directly to a delivery that missed its conditions
      (`prescribes`) is a contradiction, and linking them through the act that
      carries the specification out works. The same holds on the CCO 3.0
      proposal (CommonCoreOntologies pull request 974).*

      *Our review comment for CCO 3.0 was
      [posted on pull request 974](https://github.com/CommonCoreOntology/CommonCoreOntologies/pull/974#issuecomment-8082756077)
      on 2026-12-26 UTC; watch it for an answer (comments close 2026-12-29,
      noon Eastern). Next:
      rerun the model on the released CCO 3.0 (planned for 2026-12-31), draw the
      diagram, and send the draft by about 2027-01-08 for the session of
      2027-01-15. Ours to draft; Renato approves the sending and attends.
      Afterwards, record what changes in the owning ADR, and publish the example
      openly.*

- [~] **Exporter for whichever experiment tool the first engaged lab runs**
      (PsychoPy, jsPsych, OpenSesame, Lab Streaming Layer) `P2`
      *[`ADOPTION.md`](docs/ecosystem/ADOPTION.md) §3 D. The highest-leverage
      item on that list, because it is the only one that yields data adoption as
      a side effect of work somebody was doing anyway, and deliberately gated on
      the outreach above. Done when a user of that tool produces a valid SSTIM
      session file without having read any SSTIM documentation.*

      *Tool-neutral half **done 2026-09-27**
      ([ADR 0058](docs/decisions/0058-session-builder-in-the-clients.md)):
      `sstim.Session` and `@sstim/core/session` emit the same triples, proved by
      a shared golden file, and refuse at the call what Full would reject.
      Three tested examples in `examples/tools/` (PsychoPy, jsPsych, LSL). Left:
      both clients were published at package version 0.2.0 on 2026-09-28 and
      verified from the registries (ADOPTION.md §3 C); pip's view of PyPI
      lagged about a day and had cleared by 2026-09-29. Then the packaged
      plugin, still gated. The ranked tool list lives in ADOPTION.md §3 D. Five model gaps the
      builder hit are recorded in the ADR, not fixed: master volume required on a
      visual-only session, the 60 s planned minimum, no timing authority for a
      monotonic clock that timed audio, two modality schemes with no stated
      relation, and the mandatory preset.*

- [?] **Decide whether to publish the CEDAR link example** `P2`
      *Written and tested 2026-12-22, not in this repository: a record linked
      from CEDAR's metadata form for human neuroscience data, which has a link
      field but none for how long a stimulus was shown. The decision memo, the
      patch and its tests are in
      `~/sstim-drafts/2026-12-22-fair-workflows-review/`. The patch adds a
      folder under `examples/tools/` and changes no dependency, ontology file
      or Workbench code.*

      *Settle one thing first: the example copies field names from CEDAR's
      template, whose DOI record states no licence (`10.60745/k2wv-x835`,
      `rightsList` empty at DataCite, 2026-12-22). Next step: Renato asks the
      template's creators, named in that record, which licence applies. If it
      allows reuse and the example is wanted, apply `cedar-link.patch` and add
      its 18 tests to `make sstim-package`, which already tests the PsychoPy
      and LSL examples; that part is ours. If not, mark this `[–]`.*

- [ ] **MCP and package distribution: the open items** `P2`
      *State in [`MCP_DISTRIBUTION.md`](docs/ecosystem/MCP_DISTRIBUTION.md),
      checked 2026-12-01. (1) Done 2026-12-01: `sstim` 0.3.0 went through
      PyPI's publish workflow, and `@sstim/core@0.3.0` and `@sstim/mcp@0.4.0`
      through npm's, all with provenance. The npm trusted publishers allow
      staging only, so each npm release ends with `npm stage approve <id>` and
      the maintainer's 2FA (`packages/README.md`, Release step 5).
      (2) Done 2026-12-12: Anthropic published the Claude plugin, version
      0.2.2 from `91686e9`, recorded in
      [`ANTHROPIC_PLUGIN_SUBMISSION.md`](docs/ecosystem/ANTHROPIC_PLUGIN_SUBMISSION.md).
      ADR 0070's deferred search-text proposal was waiting on this decision. (3) When mcprush
      emails its decision, delete `.well-known/mcprush.com-claim.txt`.
      (4) Glama lists both the server and the hosted connector; the two
      Awesome list pull requests (#6479, #21156) await review; MCP.so lists
      only for a $39 fee per entry, and none was paid
      (`MCP_DISTRIBUTION.md`). (5) Done 2026-11-30: `@sstim/mcp@0.0.0-stage` is
      deprecated, pointing to `@sstim/mcp@latest`. (6) Ideas for further
      tools, starting with one that returns a `#draft=` proposal link, are in
      [`MCP_TOOL_IDEAS.md`](docs/ecosystem/MCP_TOOL_IDEAS.md).
      (7) The Claude directory's check on plugin 0.3.1 (2026-12-17) passed
      with warnings: "Unrecognized field in plugin.json", 4 findings, named
      only inside the finding; `claude plugin validate --strict` (2.1.351)
      accepts the manifest. Next step: Renato opens the finding (portal
      sign-in) and sends the four names. Keep the fields the directory reads
      for the listing (`documentationUrl`, `supportUrl`, `privacyPolicyUrl`
      and `termsOfServiceUrl` fill its Listing tab, and the warning itself
      exempts `privacyPolicyUrl`); drop any other (candidates
      `displayName`, `defaultEnabled`) in the next plugin version, not in a
      version of its own. The `icon` warning says no action is needed.*

- [ ] **Follow up the word search of SSTIM Reference** `P2`
      *Since 2026-12-31 the hosted endpoint looks up the words of a phrase that
      no term contains ([README](services/sstim-mcp-remote/README.md#concept-search)).
      45 of the 184 searches counted from 2 to 31 December had found nothing.
      Three steps, all ours. (1) At the end of January 2027 read `searchMatches`
      at <https://sstim-mcp.netlify.app/usage?days=30>: the `0` band should be
      far below a quarter. (2) Carry the same rule into `@sstim/mcp`,
      `@sstim/core` and the Python client with one shared fixture
      (`packages/fixtures/terms-search.json`), in the next package release,
      and then drop the endpoint's own copy. (3) Words people use that no name,
      alias or definition of a current term holds in 0.22.0, read on 2026-12-31
      in the Concept Reference API's catalog: SSVEP (only in deprecated terms;
      `sstim-v:phenomenonVisualSteadyStateResponse` has no alias), photobiomodulation, aromatherapy, Snoezelen
      (also §3, named methods), sensory deprivation, flotation, interactive
      projection. Each is a candidate for `skos:altLabel` or a term (§3), and
      needs the usual instruction to edit the ontology.*

- [ ] **List the parts of the field the directory search cannot find** `P2`
      *Tried 2026-12-31 with 40 buyer-style questions on the directory feed
      (`sstim_search_directory`): 10 found nothing. Ten suppliers were added
      that day from their own pages (multisensory rooms, interactive
      projection, deep pressure, vibroacoustic, vibrotactile cueing,
      floatation), and 5 now find nothing. Still open: aromatherapy, vibrating
      wristbands, any company in Poland, and a maker of vibroacoustic beds.
      Next step: choose entries for these from public sources under ADR 0062.
      Renato decides on any company there is correspondence with, before it is
      listed; those found on 2026-12-31 were left out.*

- [ ] **Register SSTIM Reference's server in the Claude directory** `P1`
      *Opened 2026-12-17. The plugin's Content tab in the Claude developer
      portal lists its connector `sstim` (`sstim-mcp.netlify.app`) as
      "Unregistered · Installs will ask the user to trust this server", with
      the buttons "Register server" and "Link existing listing". Anthropic's
      documentation says a remote server should always be submitted as its
      own MCP connector, even when a plugin references it, and that a
      connector and a plugin from the same organization can then be paired
      ([publish](https://claude.com/docs/directory/publish),
      [connector submission](https://claude.com/docs/connectors/building/submission.md)).
      It does not say what either button does, or whether registering
      removes the trust prompt: open the form to find out.*

      *Ready: no authentication, which the rules allow for public data; all
      five tools carry a `title` and `readOnlyHint: true` (live `tools/list`,
      2026-12-17); the privacy notice and terms
      (`docs/ecosystem/SSTIM_MCP_PRIVACY.md`, `SSTIM_MCP_TERMS.md`); a
      description (687 characters, limit 2,000) under "Listing details" in
      [`ANTHROPIC_PLUGIN_SUBMISSION.md`](docs/ecosystem/ANTHROPIC_PLUGIN_SUBMISSION.md).
      Ours to prepare: a one-line summary (up to 200 characters), one to five
      categories, the URL slug (permanent once published; propose
      `sstim-reference`), use cases, data-handling answers taken from the
      privacy notice, and a run of every tool in Claude as a custom
      connector, which the form asks to confirm.*

      *Needs Renato's sign-in: "Register server" on the plugin's Content tab,
      the form, and its compliance acknowledgments. Anthropic scans it and by
      default lists it as a Community connector; some submissions also get a
      person's review, with no stated time. Then pair it with the plugin.
      Instrument: the Content tab no longer reads "Unregistered". Record the
      result in `ANTHROPIC_PLUGIN_SUBMISSION.md` ("Standalone MCP connector")
      and `MCP_DISTRIBUTION.md`.*

- [ ] **Presence follow-ups: entries waiting on outside maintainers** `P1`
      *State, with the date and instrument of each check, is in
      [`SSTIM_PRESENCE.md`](docs/ecosystem/SSTIM_PRESENCE.md) §5 and §9; this
      item holds only the next step. Re-read each with the instrument the
      listing names, and update the listing and this item in the same commit.
      Opened 2026-12-13.*

      *Waiting, nothing to send (all read again 2026-12-23): the
      two Awesome list pull requests (item above), both open; LOV, asked by email on
      2026-12-13, URI applied and the three versions' files sent 2026-12-14
      (read its API record for v0.19.0 to v0.21.0, and do not write again
      unless the curator does; still 0.17.0 and 0.18.0); BARTOC
      [#428](https://github.com/gbv/bartoc.org/issues/428), the publisher and
      the download, closed as completed on 2026-12-14 (read the record's
      `publisher` and `distributions` in its JSKOS API, which timed out); Zazuko's
      prefix list,
      [rdf-vocabularies#260](https://github.com/zazuko/rdf-vocabularies/pull/260),
      open (once a release carries it, read
      `https://prefix.zazuko.com/prefix/sstim:` and move the row to the
      listing's §2.1). The TIB Terminology Service suggestion, 2026-12-13:
      its decision comes to Renato by email, and once indexed
      `https://api.terminology.tib.eu/api/ontologies/sstim` answers 200
      (500 while absent; control `obi` 200); then move the row to the
      listing's §2.1. The identifiers.org prefix request, 2026-12-14: its
      curators answer Renato by email, and once registered
      `https://resolver.api.identifiers.org/sstim:SensoryStimulation`
      answers 200 (400 while absent; control `GO:0008150` 200); then move
      the row to the listing's §2.1. Done: the LOD Cloud (2026-12-15) and
      Awesome Copilot at 0.2.1 (2026-12-14).*

      *Ours to do: create the Wikidata item for SSTIM Workbench with
      `~/sstim-drafts/2026-12-13-new-listings/wikidata_workbench_item.py`
      (dry run without `--write`; run inside `nix develop`), refused under
      `maxlag` on 2026-12-13 while the query service lagged; search for
      `haswbstatement:P9712=SCR_029394` first, so a late success is not
      duplicated, and record the QID in WORKBENCH_PRESENCE.md §2 and
      WIKIDATA_CONTRIBUTION.md. Find how AberOWL's new site takes an ontology
      (it answered again on 2026-12-13, without SSTIM), and add it if it
      takes one. And
      the Claude directory's public page, which the weekly adoption snapshot
      now checks: when `claude.com/marketplace/plugins/sstim-reference`
      reads as listed, record the URL in
      [`ANTHROPIC_PLUGIN_SUBMISSION.md`](docs/ecosystem/ANTHROPIC_PLUGIN_SUBMISSION.md)
      and the listing.*

      *Needs Renato's own sign-in: the SNOMED usage declaration for 2027,
      between 1 and 15 January 2027 (§2; 2026's was filed with the
      application). (Context7, TIB, bio.tools and identifiers.org were done
      2026-12-13 and 14. Claude Plugin Hub needs no claim: it lists both
      plugins from `w3c-cg/sstim`, read 2026-12-23.)*

---

## 8. BioSynCare Commercial (parallel track)

These tasks run independently of BSC Lab development. Listed here
because financial sustainability constrains everything else.

### Immediate launch phase (April–May 2026)
- [ ] Friends and family activation: personal messages to ~20 people,
      ask to install, rate 5 stars, use daily for one week `P1`
- [ ] Ask partners (Fracasso, Reinhart, Pino, Marins) to share with
      their networks and research groups `P1`
- [ ] Set up structured feedback channel: WhatsApp group or email list
      for early users to report experiences `P1`

### Content and social
- [ ] LinkedIn: launch post about new BioSynCare version with
      Seraphony and Rooms features `P1`
- [ ] Instagram: 3–5 posts introducing the app's use cases
      (stress, focus, sleep, dedication) `P1`
- [ ] Reddit: threads in r/productivity, r/meditation,
      r/binaural, r/getdisciplined `P1`
- [ ] TikTok: short demo videos of Seraphony generating a session
      on demand (high shareability) `P1`
- [ ] Facebook: posts in mindfulness, binaural beats, productivity
      groups `P1`
- [ ] YouTube: consider "how Seraphony works" video if capacity exists `P2`

### Monetization
- [ ] Monitor conversion from free to paid tier in first 30 days `P1`
- [ ] Evaluate subscription price increase (€2 → €5–8/month) after
      first 100 paying subscribers `P2`
      *Note: grandfather existing subscribers. Be transparent about
      introductory pricing in app store listing.*
- [ ] Evaluate adding a "Researcher" tier: unlimited sessions, session
      export, lower price — designed for academic users of BSC Lab `P2`
- [ ] Meta ads: consider budget after reaching 100 organic subscribers `P2`

### Product
- [ ] Collect and categorize user feedback on Seraphony sessions:
      what requests produce good results, what fails `P1`
- [ ] Collect feedback on Rooms: who is using it and for what `P1`
- [ ] Identify top 3 user experience friction points from early users `P1`
- [ ] Evaluate whether session duration defaults (15 min) match actual
      user behavior vs. claimed behavior (30–60 min for dedication) `P2`

### Data and research alignment
- [ ] Design GDPR/LGPD-compliant opt-in for anonymous session data
      sharing — to feed future evidence layer `P2`
      *Coordinate with BSC Lab session data infrastructure (P3)*
- [ ] Add session export feature to BioSynCare for users who want
      their own data `P3`

---

## 9. Infrastructure and DevOps

- [–] GitHub organization created: `bsc-lab` or `biosyncare-lab` `P0`
      *Superseded: the code lives in two organizations, `w3c-cg` (canonical) and
      `laBioSynCare` (the legacy origin).*
- [?] Branch protection: require PR for main, CI must pass `P1`
      *Read 2026-12-23: `w3c-cg/sstim` refuses force pushes to `main` and its
      deletion, and asks for no pull request or passing check; the legacy
      repository has no protection. The maintainer commits straight to `main`
      and pushes with `make push`, which required pull requests would stop.
      Renato decides: keep direct pushes and mark this `[–]`, or require checks
      on `w3c-cg/sstim` alone.*
- [~] Dependabot configured for npm dependency updates `P1`
      *Alerts are on for both repositories (2026-11-08). GitHub's dependency
      graph had been disabled on both, so no alert had ever fired. Update pull
      requests stay off on purpose: every lockfile change also needs
      `flake.nix`'s `npmDepsHash` refreshed, which Dependabot cannot do, so
      each of its pull requests would fail the Nix build in CI.*
- [x] Secret scanning enabled `P1`
      *With push protection, on both repositories (2026-11-08).*
- [ ] `hooks/pre-commit` — local validation mirror of CI `P1`
      *Fast checks only: Turtle syntax, `make preset-contract`,
      `make session-contract` and `make truth-audit`.*

> **GitHub traffic snapshots run twice a week**, `17 6 * * 1,4`, from the
> private `laBioSynCare/sstim-traffic` repository. A gap of up to three days
> between snapshots is the schedule rather than a failure: GitHub keeps 14 days,
> so twice a week survives three missed runs before a day is lost. Checked
> 2026-09-20, last run 2026-09-17, next 2026-09-21.

---

## 10. Decisions Pending

These require human judgment before tasks can proceed. Flagged here
to prevent AI agents from making the decision implicitly by building
something that assumes an answer.


- [–] **UI framework final confirmation**: superseded. The question was to
  be settled with Riccardo before the Phase 1 scaffold; the Workbench has
  since been built and deployed in Svelte 5.


- [?] **Juliana's advisory role**: does she want a named public role
  on `biosyncare.com` and `BSC Lab`? Her boundary is no joint work
  that could stress the relationship. A named advisory role with no
  deliverables may be acceptable. Confirm directly.


- [?] **arXiv submission path**: Renato has a PhD in physics but may
  not have current institutional affiliation. arXiv cs.SD may require
  endorsement. Check: does the IPRJ/UERJ partnership provide
  institutional affiliation for submission? Alternatively, OSF
  Preprints has no endorsement requirement.

---

## 11. Recurring Maintenance Tasks

Not project-specific — run on a schedule.

**Monthly:**
- [ ] Review npm audit output and update dependencies `recurring`
      *Last reviewed 2026-12-24, after Vite 6.4.6 and `semver` 7.8.6: 20
      entries (18 high, 2 low). Firebase 13.5 is an item in the review of
      2026-12-20; six `domutils` advisories, 13 of the entries,
      wait for a Comunica release that takes `domutils` 4.1.0; SvelteKit's need
      version 3. `SECURITY.md` "Dependency advisories" says why each is left.*
- [ ] Check pySHACL for new releases; update CI if needed `recurring`
- [ ] Review BioSynCare user feedback and extract actionable items `recurring`
- [ ] Record trademark filing progress in `TODO.md` §2 and `IP_STRATEGY.md` `recurring`

**Per release:** follow the eleven-step procedure in
[`static/ontology/README.md`](static/ontology/README.md#versioning-and-publication),
which is authoritative and enforced by `make snapshot` and `make release-dryrun`.
Not duplicated here — a second copy of a release checklist is a second thing to
forget. The one item outside it: regenerate the public BSC Lab preset JSON bundle
if the player uses it `recurring`.

**Per new public BSC Lab reference preset added:**
- [ ] If it also ships as SSTIM preset JSON, validate that against
      `static/schemas/preset.schema.json` (`make preset-contract`) `recurring`
- [ ] Create RDF instance in `static/ontology/instances/presets/` `recurring`
- [ ] Run SHACL validation on new instance `recurring`
- [ ] Verify `techDesc` cites only PUBLIC-SAFE references `recurring`

---

*This file tracks work. Dated status belongs in [`CHANGELOG.md`](CHANGELOG.md);
current state is derived by `make truth-audit`.*
