# SSTIM Publication and External Interlinking Plan

Status: active publication plan. Created 2026-06-30, last reviewed 2026-12-23.
Maintainer: Renato Fabbri. Version facts are derived from
[`void.ttl`](../../static/ontology/void.ttl) and
[`manifest.json`](../../static/ontology/manifest.json), never restated here.

This document owns outward-facing publication, discovery, citation, and
interlinking work. [IMPROVEMENT_PLAN.md](IMPROVEMENT_PLAN.md) owns internal
ontology maturity and the next semantic release gates.

External identifiers must be checked against an authoritative source before
they enter RDF. Label similarity is not sufficient evidence for an exact or
close mapping.

## Publication State

### Released and citable

- Each release is frozen under `static/ontology/<version>/`, identified by
  `https://w3id.org/sstim/<version>`, and tagged `v<version>`. `void.ttl` names
  the current one and its version DOI.
- All-versions concept DOI:
  [`10.5281/zenodo.21286974`](https://doi.org/10.5281/zenodo.21286974).
- `make zenodo-deposit` archives each release on Zenodo from its tag and mints
  the version DOI. GitHub's own Zenodo integration is disconnected on purpose,
  so publishing a GitHub release archives nothing
  ([release procedure](../../static/ontology/README.md#versioning-and-publication),
  step 11).
- The stable namespace is `https://w3id.org/sstim`.

### Implemented in the repository

- Turtle is the editable source; `make export` generates JSON-LD and RDF/XML
  for manifest-owned modules and profile entry points and generates the
  manifest-declared namespace catalogs.
- The Pages build validates RDF before publishing generated serializations.
- Module, profile, manifest, schema, and namespace-catalog routing rules are
  maintained in `docs/ecosystem/w3id/sstim/.htaccess`. Cutting a release changes
  none of them: the snapshot routes are patterns that already cover the next
  version ([ADR 0053](../decisions/0053-wildcard-snapshot-routes.md)).
- `static/ontology/manifest.json` is the authoritative module and profile bill
  of materials. It declares the persistent schema identifier
  `https://w3id.org/sstim/manifest-schema/1`, dependency and profile closures,
  checksums, runtime graphs, and publication artifacts.
- Every module has machine-readable ontology metadata, licensing, dependency,
  ownership, and synchronized release-version information. Every profile entry
  point also uses the W3C Profiles Vocabulary (`prof:Profile`) to advertise its
  specification, constraints where available, and manifest resources.
- `static/ontology/void.ttl` describes the module graph and public instance
  data with VoID/DCAT distributions, examples, vocabularies, and checked counts.
- The core ontology links back to the VoID dataset with `void:inDataset`.
- `static/ontology/context.jsonld` covers the public ontology and instance-data
  surface and is checked against the loader manifest and RDF terms.
- `make validate` integrates Turtle parsing, SHACL, HermiT reasoning,
  repository quality checks, SPARQL competency queries, and graph-isomorphic
  JSON-LD/RDF/XML round trips. The weak Core SHACL contract keeps channel and
  target links optional but requires an asserted channel to be typed
  `sstim-ex:StimulusChannel` and an asserted target to be an IRI or blank node.
- The last recorded FOOPS assessment, on 2026-07-11, scored 87.5%. Minimum
  metadata and both version-IRI checks passed, and the remaining failures
  depended on prefix and ontology registry discovery, which SSTIM has gained
  since. No later run is recorded in this repository.
- `make ontology-docs` generates WIDOCO reference documentation for the
  manifest-defined Full semantic profile (WIDOCO 1.4.25 pinned in the flake;
  the RDF closure is unioned before OWL translation; gap-filling metadata in
  `docs/ontology/widoco.properties`). `pages.yml` publishes it to
  `/ontology/docs/` in the deployed artifact only — never committed (ADR 0023).
  Live at `https://w3c-cg.github.io/sstim/ontology/docs/` (checked
  2026-12-23).
- The documentation and the knowledge browser cross-link per term: WIDOCO
  anchors are term local names, and the graph view resolves the same
  `#LocalName` fragments to nodes.

### Still external or deployment-dependent

1. **Registry records.** Which registries hold SSTIM, at which version, and what
   each one still waits for is kept in
   [REGISTRY_SUBMISSIONS.md](REGISTRY_SUBMISSIONS.md).
2. **New kinds of route.** A release needs no change at w3id.org (ADR 0053,
   [ADR 0060](../decisions/0060-every-unversioned-iri-resolves-to-a-release.md)).
   A new kind of identifier does, and its target must be deployed before the
   rule is merged ([w3id guide](../ecosystem/w3id/README.md)).
3. **Wikidata links for later terms.** The item for SSTIM exists
   ([Q141325360](https://www.wikidata.org/wiki/Q141325360)), and 58 items for
   related concepts link back. [WIKIDATA_CONTRIBUTION.md](WIKIDATA_CONTRIBUTION.md)
   holds the rest.

A browser that opens the ontology IRI reaches `/namespace/`, a page that
explains the bare namespace and forwards a term fragment to the knowledge
browser ([ADR 0055](../decisions/0055-namespace-iri-resolves-to-a-release.md)).
Revisit that routing only if a registry review requires static documentation at
the IRI itself; the change is one `.htaccess` rule.

A frozen term-space remains the citable release independently of mutable
development work. Depositing it on Zenodo, which mints the version DOI, must
never require rewriting an already published snapshot.

### Ontology snapshot versus release archive

These are two different boundaries:

- `make snapshot VERSION=X.Y.Z` copies the release-prepared, manifest-selected
  modules, shape graphs, profile entry points, manifest, and schema into
  `static/ontology/<version>/` as one byte-identical artifact set;
- `make zenodo-deposit VERSION=X.Y.Z` archives the whole repository at the
  release tag (`git archive`), deposits it, and mints the version DOI.

Excluding a file from `make snapshot` therefore does **not** prove that it is
absent from the Zenodo deposit: every file committed at the tag is in it.

Release rule: this repository may contain reusable terms, public non-personal
implementation data, and explicitly synthetic contract fixtures. Real
ecosystem records in the default mutable/live-only tier must be published from
an external store that is not part of this Zenodo-tracked repository. A real
record may enter an immutable deposit only through the separately implemented
archival-consent pipeline. The release checklist must verify this boundary
before creating a tag.

## Identifier and Version Policy

SSTIM keeps human-readable w3id IRIs such as
`https://w3id.org/sstim#FrequencyBand`. This supports Web and W3C-community
use and is the canonical identifier policy.

Releases are versioned as one ontology set:

- the root Kernel ontology carries the whole-set release `owl:versionIRI`;
- module files carry `owl:versionInfo` but no independent release identity;
- a released manifest carries `immutableRelease` URLs and an exact immutable
  `publication.versionedUrl` for every snapshotted module and profile;
- its `$schema` and `immutableRelease.schemaUrl` identify the frozen versioned
  `manifest.schema.json`, rather than the mutable schema PID;
- released profile entry points import the exact versioned sibling Turtle files
  in their declared semantic closure, never mutable latest-module IRIs;
- their PROF resource descriptors identify the immutable profile entrypoint,
  selected shape artifact, and frozen manifest rather than mutable discovery
  endpoints;
- before release preparation, the live Full profile imports the exact Exposure
  module at `/sstim/module/exposure`, never the aggregate `/sstim/exposure`
  namespace document; its `dct:requires` may still name `/sstim/exposure` as
  the logical ontology identifier;
- `static/ontology/<version>/` is the immutable, citable whole-set snapshot;
- generated JSON-LD/RDF/XML files are serializations, not independent sources;
- the Zenodo version DOI identifies the complete deposited archive of the
  release tag, within which `static/ontology/<version>/` is the authoritative
  term-set snapshot; and
- the concept DOI identifies the continuing project.

See [ADR 0020](../decisions/0020-whole-set-snapshot-versioning.md).

## Content Negotiation and Documentation

The finalized modular behavior is below. Every machine-readable answer comes
from the latest release in `latest/`, never from the development line
([ADR 0055](../decisions/0055-namespace-iri-resolves-to-a-release.md),
[ADR 0060](../decisions/0060-every-unversioned-iri-resolves-to-a-release.md));
`/sstim/{version}` pins one release. Route changes stay staged until their
targets are deployed and the matching perma-id rules are merged and verified.

| Request | Machine-readable representation | HTML representation |
|---|---|---|
| `/sstim` | Generated Full semantic namespace catalog in negotiated Turtle, JSON-LD, or RDF/XML | Namespace page `/namespace/`; a term fragment goes on to its graph node |
| `/sstim/kernel` | Exact Kernel (`sstim-core`) in the negotiated RDF syntax | WIDOCO documentation |
| `/sstim/exposure` | Generated Stimulus + Exposure namespace catalog in the negotiated RDF syntax | Namespace page `/namespace/exposure/`; a term fragment goes on to its graph node |
| `/sstim/vocab` | Exact vocabulary module in the negotiated RDF syntax | Workbench home page; a term fragment goes on to its graph node |
| `/sstim/ecosystem` | Exact ecosystem module in the negotiated RDF syntax | Workbench home page; a term fragment goes on to its graph node |
| `/sstim/module/exposure` | Exact Exposure semantic module (`sstim-exposure`) in the negotiated RDF syntax | WIDOCO documentation |
| `/sstim/profile/{kernel,core,core-plus,full}` | PROF-enabled profile entry point in the negotiated RDF syntax | WIDOCO documentation |
| `/sstim/manifest` | JSON suite manifest | Not a separate HTML contract |
| `/sstim/manifest-schema/1` | JSON Schema for the manifest | Not a separate HTML contract |
| Other `/sstim/<module-slug>` routes | Exact concern, bridge, alignment, or shape module in the negotiated RDF syntax | WIDOCO documentation |

**The rule behind that column, adopted 2026-08-23.** A hash namespace whose terms
are defined across more than one module resolves HTML to the knowledge browser;
everything else resolves to the generated reference documentation.

The reason is that a server never receives a fragment. `/sstim/vocab` and
`/sstim/vocab#alpha` arrive identically, so one destination has to serve both,
and only the browser can serve the second: it reads the fragment client-side,
selects the term, and links onward to that term's reference entry. Neither
generator can. Measured 2026-08-23: WIDOCO anchors by full IRI
(`id="https://w3id.org/sstim/exposure#StimulusChannelRole"`) and pyLODE by label
(`id="Alpha"` for `sstim-v:alpha`, which is also the wrong case), while the
browser carries the bare local name. Both left the reader at the top of an index
with nothing selected, which is what
[perma-id/w3id.org#6594](https://github.com/perma-id/w3id.org/pull/6594) fixed.

Four namespaces take the browser route. Measured on 0.21.0 on 2026-12-23,
`sstim#` is defined across ten modules and `exposure#` across two (exposure and
stimulus). `vocab#` and `ecosystem#` turned out to be defined in one module each,
so they do not meet the test as worded; they keep the route for the reason above,
because their terms are nodes the browser can select.

`shapes#` and `core-shapes#` deliberately do not. Each is defined by exactly one
module, so its module file is already a complete namespace document, and SHACL
shapes are not drawable in the knowledge browser: measured 2026-08-23,
`/graph/#AudioTrackShape` selects nothing. Sending a shape IRI there would strand
the reader on a graph with no selection, which is worse than a page that at least
documents the shape. Revisit if shapes become drawable, or if the generated pages
gain local-name anchors (see the two defects below).

### Two known defects in this contract

Both were found on 2026-08-23 while fixing the routing above. Neither is caused
by it, and neither is fixed by it.

**1. `vocab` serves its terms without what other modules say about them.**
`/sstim/vocab` returns `sstim-vocab.ttl` alone. No term is missing from it:
measured 2026-12-23, when the release was 0.21.0, all 501 `sstim-v:` terms are
defined there, and 0.22.0 changed none of them. What is
absent is the external mappings `alignments` states for 56 of them and the
exposure links `technique-exposure` states for 39, and nothing marks the answer
partial. The Full catalog at `/sstim` carries all of it. The fix is to generate a
catalog for `vocab`, the way `sstim-exposure-namespace.ttl` is generated, and to
point the RDF representations at it. *(This entry first said that terms were
absent and that `/sstim/ecosystem` had the same gap. All 83 `sstim-eco:` terms
are defined in `sstim-ecosystem.ttl`, and no other module describes them.)*

**2. Neither documentation generator anchors by local name.** WIDOCO anchors by
full IRI and pyLODE by label, so no term IRI has ever landed on its own entry in
the documentation, in any namespace. `scripts/fix-widoco-links.mjs` already
post-processes WIDOCO output and is the natural place to add local-name `id`
aliases; pyLODE needs the equivalent. Fixing this would make term IRIs work in
the documentation as well as in the browser, and it is the real fix for `shapes`
and `core-shapes`, which cannot use the browser route at all.

`/sstim/exposure` is a namespace document and must not appear as the Exposure
module's `owl:imports` target. The development Full profile uses
`/sstim/module/exposure`, which like every module route answers with the latest
release (ADR 0060); a released Full profile uses the corresponding immutable
versioned sibling Turtle file. A `dct:requires` reference to the
logical `/sstim/exposure` ontology identifier is not a retrieval import.

WIDOCO reference documentation is published at
`https://w3c-cg.github.io/sstim/ontology/docs/` and cross-linked with the
knowledge browser rather than being the redirect target (ADR 0023).

The generated RDF targets must be deployed before the external w3id rule is
merged. After deployment, verify the namespace catalogs, exact Kernel, every
exact module distribution endpoint (including `/sstim/module/exposure`), every
profile IRI, manifest and schema PID, versioned IRI, and `/sstim/void` with
explicit `Accept` headers and redirect checks.

WIDOCO output must be reproducible in CI and must not be edited manually. The
documentation should expose:

- ontology metadata and citation;
- class and property documentation;
- SKOS schemes and concepts;
- imported/reused vocabularies;
- diagrams where they remain readable;
- license and provenance;
- links to SHACL, VoID, frozen versions, and source control.

## Registry Strategy

Registries should receive a released ontology URI, not a development branch.
Submissions follow successful WIDOCO and w3id verification. This table keeps the
decisions; dates, record links and open requests are in
[REGISTRY_SUBMISSIONS.md](REGISTRY_SUBMISSIONS.md).

| Channel | Decision | Purpose / constraint |
|---|---|---|
| DBpedia Archivo | **Done** | External archiving and automated ontology-quality feedback. |
| LOV | **Done** | Vocabulary discovery and term search; requires stable dereferencing and metadata. |
| prefix.cc | **Done** | Public prefix-to-namespace lookup (`sstim` registered). |
| BARTOC | **Done** | Discovery for the SKOS terminology layer. |
| DBpedia KG Catalog | **Done** | New, actively developed, maintainer soliciting beta testers; ontologies in scope (domain 8) with CSO as precedent. |
| BioPortal | **Done** | Biomedical browsing, APIs, and candidate mapping discovery. |
| OLS | Submitted, not accepted (2026-09-17) | OBO-adjacent browsing without changing SSTIM identifiers. |
| FAIRsharing | **Done** | FAIR standard/resource registration linked to the DOI. |
| OpenAIRE | Nothing to submit | Broader research-output discovery. It harvests the Zenodo record. |
| Wikidata | Incremental | One ontology item (done), then conservative term links. |
| Wikipedia | Defer | Requires independent secondary-source notability. |
| OBO Foundry membership | Decline for now | Current human-readable IRIs do not follow the OBO numeric identifier policy. |

Registry records must use the stable ontology URI, concept DOI, current release
DOI, CC BY 4.0 ontology license, creator ORCID, source repository, release date,
and the exact released version. These values, the per-registry intake notes, and
the submission-status records live in
[REGISTRY_SUBMISSIONS.md](REGISTRY_SUBMISSIONS.md).

## External Mapping Policy

### Wikidata

SSTIM has one item, [Q141325360](https://www.wikidata.org/wiki/Q141325360). Keep
its official website, ontology type, license, DOI, repository, and namespace
current, using verified property and item identifiers.

Term-level mappings follow these rules:

- `skos:exactMatch` only when identity is defensible in both directions;
- `skos:closeMatch` when the concepts can be used similarly but differ in
  extension or modeling granularity;
- `skos:relatedMatch` for a useful thematic relationship without equivalence;
- no reverse Wikidata statement until the SSTIM term is released and stable;
- record the verification date and authoritative source in the alignment file.

Do not create Wikidata items for project-specific techniques merely to obtain a
mapping target. Independent published sources and notability must come first.

### Biomedical ontologies

SSTIM reuses BFO, IAO, OBI, and COB terms by stable PURL where their semantics
fit. This is interoperability, not OBO Foundry membership.

Future MeSH, SNOMED CT, NCIt, or other biomedical mappings must be individually
verified. The previous MeSH `D012910` candidate was rejected on 2026-07-10
because the official NLM record identifies it as *Snake Venoms*. SSTIM asserts
no general MeSH mapping for sensory stimulation until a valid target is found.

BioPortal mapping suggestions may identify candidates, but suggestions are a
review queue rather than evidence for an RDF assertion. Licensing constraints
must also be checked before adding mappings.

`make alignment-verify` (`scripts/verify-alignments.py`) dereferences every
external mapping the ontology asserts at the service that mints the identifier:
Wikidata, the NLM MeSH endpoints, EBI OLS4 for OBO IRIs, and tx.fhir.org for
SNOMED CT. It fails on a target that does not exist, is obsolete, is a scholarly
article or clinical trial rather than the subject itself, or carries no
`owl:Axiom` provenance with a `dct:date`. It is network-dependent and opt-in for
the same reason `registry-verify` is, and an unreachable authority is INCOMPLETE
rather than absence. It is the only instrument in the repository that can see
this class of defect: a wrong identifier parses, validates and reasons exactly
like a right one.

Its candidate mode searches the same authorities for concepts that carry no
mapping. Its output is a review queue on the same footing as BioPortal's
suggestions. The reviewed first tranche is
[ALIGNMENT_CANDIDATES.md](ALIGNMENT_CANDIDATES.md).

If OBO membership later becomes strategically important, evaluate a generated
bridge rather than replacing canonical SSTIM IRIs. Any equivalent-class bridge
requires an ADR, migration analysis, and external ontology review.

### DBpedia and Wikimedia

DBpedia core is derived from Wikimedia content; it is not the submission path
for a standalone ontology. DBpedia Archivo is the appropriate ontology archive
and quality channel.

Defer a Wikipedia article until independent reliable sources establish
notability. Reusable diagrams may be published to Wikimedia Commons under CC BY
4.0 after their terminology matches a released SSTIM version.

## Rollout

### Phases 1–3: modular mechanics, release, and routes — done

The modular publication mechanics, the first modular release, and the deployed
route matrix all landed by 2026-08-04. `make release-dryrun` (part of
`make validate`) keeps rehearsing the sequence continuously, which is what
prevents these steps from silently rotting between releases. The recurring
per-release procedure is in
[`static/ontology/README.md`](../../static/ontology/README.md#versioning-and-publication);
it is not duplicated here.

### Phase 4: registries and knowledge-graph links (mostly done)

The registry submissions, the SSTIM item in Wikidata and its reciprocal links
are made, and [REGISTRY_SUBMISSIONS.md](REGISTRY_SUBMISSIONS.md) and
[WIKIDATA_CONTRIBUTION.md](WIKIDATA_CONTRIBUTION.md) hold the record. What stays
open:

- the requests other maintainers have not answered yet, listed in the first of
  those files;
- a review of the biomedical mappings by a domain or ontology expert
  ([ALIGNMENT_CANDIDATES.md](ALIGNMENT_CANDIDATES.md));
- reciprocal links for terms released later, only where equivalence is verified.

## Publication Acceptance Criteria

SSTIM is first-class for public reuse when:

- the namespace documents, exact module distribution endpoints, and profiles
  dereference through w3id to Turtle, JSON-LD, RDF/XML, and stable HTML as
  requested;
- `/sstim` serves the generated Full namespace catalog, `/sstim/kernel` serves
  the exact Kernel, and `/sstim/exposure` serves the generated two-module
  namespace catalog in machine-readable negotiations, while
  `/sstim/module/exposure` serves only the exact Exposure semantic module;
- generated serializations parse and represent the same source graphs;
- SHACL, OWL reasoning, quality, and competency audits run in CI;
- every released profile has a nonempty positive fixture and at least one
  executable competency query; each profile with a nonempty SHACL closure also
  has nonempty out-of-scope and adversarial fixtures;
- machine-readable metadata includes creator, license, namespace, version,
  DOI, provenance, distributions, and checked graph counts;
- every release has an immutable snapshot, Git tag, changelog entry, and Zenodo
  version DOI under the same concept DOI;
- every released manifest advertises immutable versioned artifact URLs, and
  each released profile imports only its exact versioned sibling closure;
- every release audits the complete tagged repository state and contains no
  private ledger or real ecosystem record from the mutable/live-only tier;
- WIDOCO documentation and citation instructions identify the current release;
- accepted registry records link to the stable ontology URI and current DOI;
- external mappings are conservative, source-verified, and review-dated;
- no public metadata implies clinical efficacy or exposes private participant or
  BioSynCare catalog data.

## Submission Record Template

For each external service, record:

```text
Service:
Submitted URL:
Submitted version:
Release DOI:
Date:
Account/maintainer:
External record ID or URL:
Status:
Required follow-up:
```

This makes publication state auditable and prevents repository documentation
from claiming an external registration before it is accepted and live.
