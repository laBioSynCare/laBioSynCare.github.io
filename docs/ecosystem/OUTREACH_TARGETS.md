# Outreach Targets

> **Status: working outreach registry (not as-built).** Prospective labs,
> organizations, standards bodies, and events to engage as SSTIM/BSC Lab moves
> from technical readiness to ecosystem participation. Strategy and KPIs are in
> [`ECOSYSTEM_INTEGRATION.md`](ECOSYSTEM_INTEGRATION.md) (Workstream 3); confirmed
> partners graduate to [`PARTNERS.md`](PARTNERS.md); named people/orgs recorded in
> RDF follow [ADR 0024](../decisions/0024-stakeholder-ecosystem-modeling.md).

## Consent & framing rules (read before contacting anyone)

- **Admission and removal** ([ADR 0024](../decisions/0024-stakeholder-ecosystem-modeling.md),
  [ADR 0031](../decisions/0031-qualified-ecosystem-records.md),
  [ADR 0032](../decisions/0032-visible-pending-status-ecosystem-records.md),
  [ADR 0062](../decisions/0062-sensory-stimulation-ecosystem-contributor.md)):
  public organization facts use notify-and-honor, so an organization's sourced
  record may go live on the curator's decision and the notification follows. A
  named person's record goes live only after a real notification, and then only
  at the visible *Notification sent* status, so the person can review it in
  context; it is marked approved only once the person self-publishes or gives
  authenticated consent for the exact relationship and purpose. A prose
  confirmation in `PARTNERS.md` / `ADVISORY_BOARD.md` counts as consent only when
  it explicitly covers that scope. Objections and removals are honored promptly.
- **Listing is not recording.** The public
  [stakeholder directory](https://w3c-cg.github.io/sstim/ecosystem/directory/)
  lists organizations and people from public sources without contacting anyone.
  A directory entry carries no record, status or claim of engagement; a target
  graduates from it to a live record by the rule above.
- **The ask is "encode / reproduce a protocol," never "endorse BSC"** and never
  "validate our health benefits." Endorsement of a policy charter is an *ethical*
  commitment, not scientific or product validation.
- **No medical/therapeutic claims** in any outreach material (`CLAUDE.md` §3.5,
  [`../concept/SCOPE.md`](../concept/SCOPE.md)).
- **Lead with the solved problem** (reproducibility, protocol comparison,
  machine-actionable methods, exposure/safety recording), not with the ontology.

## Targets

Status legend: `not-contacted` · `contacted` · `in-dialogue` · `engaged` · `declined`.

| Circle | Target | The ask | Status |
|---|---|---|---|
| Standards | **HED Working Group** (INCF-endorsed) | Review one SSTIM–HED/BIDS worked example | **engaged** — contacted 2026-08-20 through [hed-schemas#416](https://github.com/hed-standard/hed-schemas/issues/416) and [hed-javascript#836](https://github.com/hed-standard/hed-javascript/issues/836); three maintainers replied inside 48 h, and Kay Robbins met with Renato on 2026-08-25. Item 2 is settled, item 1 half settled, and item 3 answered by the meeting; items 4 and 5 and the definition-shape question remain open. Mapping 0.5.0 implements the pause/resume ruling. The item 6 fix, [bids-validator#442](https://github.com/bids-standard/bids-validator/pull/442), merged 2026-08-27 and passed re-test; #836 remains open for residual error presentation. Renato sent the requested 11-event follow-up on 2026-08-28; the pair is in [`docs/ontology/hed/kay-robbins-2026-08-27/`](../ontology/hed/kay-robbins-2026-08-27/README.md) and the sent record is private under ADR 0031. Kay Robbins returned that pair corrected on 2026-09-02 ([hed-schemas#422](https://github.com/hed-standard/hed-schemas/issues/422)), and mapping 0.6.0 absorbed the correction. See [ADR 0025](../decisions/0025-hed-bids-interoperability-crosswalk.md) |
| Standards | **NCOR** (National Center for Ontological Research; BFO/CCO office hours) | Review, in open office hours, how BFO and CCO separate a stimulus specification, the stimulation process, the delivered signal and its measurement | **in-dialogue**: contacted 2026-12-09 by email; invited on 2026-12-14 to bring a worked example in which the specified stimulus, the delivered stimulus and the recorded measurements diverge, with a preliminary diagram sent ahead ([TODO.md](../../TODO.md) §7) |
| Research | **IIT U-VIP lab** (Monica Gori, Genoa) | Nominate one protocol to encode across BIDS/HED/SSTIM | not-contacted |
| Research | **UniGe–San Martino–IIT ANTARES Joint Lab** | Nominate one protocol to encode | not-contacted |
| Research | **IMRF** (Intl. Multisensory Research Forum; 2026 meeting) | Present the interoperability / reproducibility result | not-contacted |
| Research | **UCL Multi-Sensory Devices Group** (Marianna Obrist) — "sensory-driven microinterventions" | Nominate one protocol to encode | not-contacted |
| Implementation | **Web Audio Conference** + **W3C Audio Community Group** | Natural home for Patch Studio, timing, browser synthesis, reproducibility | not-contacted |
| Policy | **European Brain Council** + Charter for Responsible Development of Neurotechnologies | BioSynCare *may* endorse the Charter (ethical commitment only) | not-contacted |
| Entrepreneurial | **Clust-ER Health & Wellness** (Emilia-Romagna) | Regional BSC pilot (~€500 + IVA, ≤50 people); keep pilot evidence separate from research validation | **contacted** 2026-09-21 by email, as a BioSynCare enquiry; outcome in the private tracker |
| Community | **NeuroTechX** (30+ chapters) | Join and demonstrate BSC Lab — do **not** create a new community/moderation burden | not-contacted |
| Events | **Brain Innovation Days 2026** (Brussels, 18–19 Nov) | Innovation Hall application | **dropped 2026-09-15** — the 1 September deadline and the unconfirmed 15 September extension both passed with the row untouched. Kept so it is not re-proposed |

> **Verify before recording in RDF:** external identity IDs (ORCID / ROR /
> Wikidata) for any named individual or org must be checked live against the
> authoritative record (ADR 0024 §3); none are pre-filled here to avoid
> fabrication.

## 90-day sequence

1. **HED/BIDS bridge** — publish one end-to-end SSTIM–HED/BIDS example; request
   HED WG review. *(Depends on [`HED_BIDS_INTEROP.md`](HED_BIDS_INTEROP.md) + a worked example.)*
2. **External research use case** — ask Gori/ANTARES and UCL to nominate one
   protocol each to encode (not to endorse).
3. ~~**Brain Innovation Days** — apply before 1 Sept.~~ Dropped 2026-09-15; see the target row.
4. **W3C group growth** — recruit from ≥4 constituencies (experimental
   neuroscience, multisensory HCI, semantic standards, device/software devs).
5. **Regional commercialization** — Clust-ER Health 30-day BSC pilot; commercial
   evidence kept separate from research validation.
6. **Governance** — preserve SSTIM (vendor-neutral) / BSC Lab (open) / BioSynCare
   (closed) separation; publish conflicts of interest; seek an independent
   co-maintainer.

## Decision KPIs

- ≥2 non-BSC protocols represented in SSTIM.
- ≥1 external institutional reviewer or co-maintainer.
- ≥1 reviewed HED/BIDS interoperability artifact.
- W3C participation **4 → ≥12**, representing ≥3 unaffiliated institutions.
- ≥1 research collaboration **and** ≥1 commercial pilot — reported separately.

## Outreach log

| Date | Target | Channel | Response | recordSource | Status |
|---|---|---|---|---|---|
| 2026-09-19 to 2026-11-27 | Researchers, companies and foundations, mostly in Italy, Ireland and the UK | Email from the maintainer's outreach mailbox; meetings in Dublin, 28 to 30 October 2026 | Several conversations open; no outside data, dependent or new Community Group participant yet | private tracker | in progress |

**The per-contact log is private.** Outreach since 2026-09-19 runs from the
maintainer's mailbox and a private tracker, under the rule in ADR 0031 that the
messages themselves, and who said what, are not published. A reply that changes
what we do is recorded as a statement in the document that owns it, and a
target above changes status here when one of them is contacted. Whether the
outreach is producing use is measured in [USAGE_SIGNALS.md](USAGE_SIGNALS.md).
