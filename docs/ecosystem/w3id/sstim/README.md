# sstim — Sensory Stimulation Ontology

Persistent identifiers for **SSTIM**, an OWL ontology with a companion
SKOS vocabulary and SHACL validation shapes describing sensory
stimulation protocols (auditory, visual, haptic), their parameters, and
evidence chains. Developed through the
[W3C Sensory Stimulation Vocabulary Community Group](https://www.w3.org/groups/cg/sstim/)
in the open-source [SSTIM](https://github.com/w3c-cg/sstim) repository, and
previously published from the BSC Lab project. Community Group work is not a W3C
Recommendation and is not W3C-endorsed technology.

- **Base PID:** <https://w3id.org/sstim>
- **Target:** <https://w3c-cg.github.io/sstim/ontology/>
- **Exception:** the frozen manifests for 0.13.0 through 0.16.0 keep a target at
  <https://labiosyncare.github.io/ontology/>. Those four files state
  root-absolute paths and are immutable, so served under a mount their own
  references escape the mount and 404. Measured on both origins rather than
  assumed. Every other route, including every other artifact in those same
  snapshots, moved.

## Maintainer

**Renato Fabbri** — GitHub [@ttm](https://github.com/ttm) —
renato.fabbri@gmail.com —
ORCID [0000-0002-9699-629X](https://orcid.org/0000-0002-9699-629X)

Future PRs touching `sstim/` will be authored or approved by
[@ttm](https://github.com/ttm).

## Routes

[perma-id/w3id.org#6480](https://github.com/perma-id/w3id.org/pull/6480) merged
on 2026-08-03, so the registry now serves these rules. Verified live on
2026-08-04 across 19 route/`Accept` combinations: the namespace catalogues, the
exact Kernel and Exposure module endpoints, the four profile entry points, the
extracted modules, `manifest`, `manifest-schema/1`, and the frozen snapshots all
resolve as modelled, in Turtle, JSON-LD, and RDF/XML. Turtle is the default for
an absent or wildcard `Accept`; a browser reaches human documentation; `q=0`
makes a type unacceptable without suppressing the others; and an unknown version
or filename returns `404` rather than redirecting to a missing target.

**`Vary: Accept` is not emitted, and cannot be from here.** The directive is in
this file and mod_headers is active — `Access-Control-Allow-Origin` from the
same block does survive — but no w3id.org `303` carries `Vary`, including
namespaces that request it with `Header merge`. The one namespace that does emit
it answers `200` from a different backend, so it is not a counterexample. The
practical risk is bounded rather than accepted blindly: these `303`s carry no
`Cache-Control`, `Expires`, `ETag`, or `Last-Modified`, and `303` is not
heuristically cacheable under RFC 9111, so a conformant shared cache should not
store them in the first place. The directive stays, correct if the server ever
permits it.

Top-level sources are the mutable development line and must never be confused
with a released snapshot; `void.ttl` names the latest immutable release. No
persistent route answers from them: every unversioned RDF and JSON route
resolves through `latest/`, the newest frozen release (ADR 0055 for `/sstim`,
ADR 0060 for the module, profile, catalogue and manifest routes, live since
[perma-id/w3id.org#6822](https://github.com/perma-id/w3id.org/pull/6822)
merged on 2026-10-05). `check-w3id-route-targets` fails on any route to
a top-level ontology artifact.

**Copy `.htaccess` to the registry verbatim; do not copy this README.** The
registry's `sstim/README.md` is a trimmed version of this file. perma-id asks
that submissions carry "redirects and basic information" only, so the registry
copy keeps the maintainer block, route table, and negotiation rules, and drops
this file's `make` commands, script paths, and registry-state tracking, which
describe how BSC Lab produces the targets rather than how the redirects behave.

| PID | Content | Registry state |
|---|---|---|
| `/sstim` | RDF: generated Full namespace catalogue `sstim-namespace.{ttl,jsonld,rdf}` for dereferencing `sstim:` hash terms; HTML: human documentation | Live |
| `/sstim/kernel` | Exact small Kernel distribution `sstim-core.{ttl,jsonld,rdf}` | Live |
| `/sstim/exposure` | RDF: generated Stimulus + Exposure catalogue `sstim-exposure-namespace.{ttl,jsonld,rdf}`, preserving dereference of the moved `exposure#StimulusChannel` term. HTML: Exposure namespace page at `/namespace/exposure/`, forwarding term fragments to the knowledge browser | Live; the HTML redirect since [#7165](https://github.com/perma-id/w3id.org/pull/7165) merged on 2026-11-17 (measured 2026-12-02) |
| `/sstim/module/exposure` | Exact Exposure semantic module `sstim-exposure.{ttl,jsonld,rdf}` | Live |
| `/sstim/{vocab,shapes,alignments,patch-studio,ecosystem}` | Previously published module distributions | Live |
| `/sstim/{stimulus,core-shapes,common,technique,configuration,session,evidence,neuromodulation,neuromodulation-evidence,evidence-exposure,technique-exposure}` | Manifest-owned modules | Live |
| `/sstim/manifest` | Authoritative JSON bill of materials | Live |
| `/sstim/context.jsonld` | SSTIM's JSON-LD context. The live context, the one decided exception to ADR 0060: terms are deprecated, never deleted, so it grows rather than changes | Live since [#6827](https://github.com/perma-id/w3id.org/pull/6827) merged on 2026-10-09 |
| `/sstim/manifest-schema/1` | Version 1 JSON Schema, with identity `https://w3id.org/sstim/manifest-schema/1` | Live |
| `/sstim/profile/{kernel,core,core-plus,full}` | OWL entry points with W3C PROF metadata for manifest and applicable-shape discovery | Live |
| `/sstim/ecosystem/biosyncare` | The BioSynCare Ecosystem programme catalog record. Distinct from `/sstim/ecosystem` (the OWL module, matched exactly) and `/sstim/ecosystem-record/...` (live records). RDF: its instance file, in Turtle or JSON-LD | Live, JSON-LD included since [#7386](https://github.com/perma-id/w3id.org/pull/7386) merged on 2026-12-03 (measured 2026-12-17) |
| `/sstim/framework/bsc` | BSC framework catalog record. RDF: its instance file, in Turtle or JSON-LD | Live, JSON-LD included since [#7386](https://github.com/perma-id/w3id.org/pull/7386) merged on 2026-12-03 (measured 2026-12-17) |
| `/sstim/framework/bsc/vocab` | The BSC framework's own vocabulary, which no SSTIM release carries (ADR 0061). RDF: Turtle only. HTML: the knowledge browser with `?ns=bsc-v`, so a term fragment selects the `bsc-v:` term, not the SSTIM term of the same local name it replaced | Live since [#6827](https://github.com/perma-id/w3id.org/pull/6827) merged on 2026-10-09 |
| `/sstim/framework/bsc/shapes` | The BSC framework's catalog shapes, Turtle for every client | Live since [#6827](https://github.com/perma-id/w3id.org/pull/6827) merged on 2026-10-09 |
| `/sstim/implementation/{bsclab,biosyncare}` | Application catalog records. RDF: their instance file, in Turtle or JSON-LD. HTML: the record's profile page, `/implementation/{id}/` (ADR 0075) | Live, JSON-LD included since [#7386](https://github.com/perma-id/w3id.org/pull/7386) merged on 2026-12-03; the profile pages since [#7564](https://github.com/perma-id/w3id.org/pull/7564) merged on 2026-12-17 (measured 2026-12-19) |
| `/sstim/implementation/bsclab/component/patch-studio` | Patch Studio software-component catalog record. RDF: its instance file, in Turtle or JSON-LD. HTML: its profile page, as above | Live, JSON-LD included since [#7386](https://github.com/perma-id/w3id.org/pull/7386) merged on 2026-12-03 (measured 2026-12-19) |
| `/sstim/implementation/ttm-music` | The `music` Python library's catalog record. RDF: the implementations instance file, in Turtle or JSON-LD. HTML: its profile page, as above | Staged here 2026-12-19; answers 404 until its upstream w3id.org pull request is merged (measured 2026-12-19) |
| `/sstim/implementation/bsclab/{preset,protocol,experiment}/{name}` | Committed BSC Lab presets, protocols and experiments, one Turtle file each (ADR 0065). HTML deep-links to the record's graph node; RDF returns the record's own file, in Turtle or JSON-LD | Live, JSON-LD included since [#7386](https://github.com/perma-id/w3id.org/pull/7386) merged on 2026-12-03 (measured 2026-12-17) |
| `/sstim/implementation/bsclab/evidence/{path}` | Committed evidence records, nested paths included. HTML deep-links to the record's graph node; RDF returns its generated record document, in Turtle or JSON-LD | Live, JSON-LD included since [#7386](https://github.com/perma-id/w3id.org/pull/7386) merged on 2026-12-03 (measured 2026-12-17) |
| `/sstim/ref/{KEY}` | Committed bibliographic references. HTML deep-links to the record's graph node; RDF returns its generated record document, in Turtle or JSON-LD | Live, JSON-LD included since [#7386](https://github.com/perma-id/w3id.org/pull/7386) merged on 2026-12-03 (measured 2026-12-17) |
| `/sstim/specialist/{id}` and `/sstim/organization/{id}` namespaces (`synthetic-*` excluded) | Mutable live-only ecosystem projection | Live (measured 2026-12-02) |
| `/sstim/ecosystem-record/{relationship,activity,role}/{id}` namespaces (`synthetic-*` excluded) | Mutable live-only ecosystem projection | Live (measured 2026-12-02) |
| `/sstim/void` | VoID + DCAT dataset description (Turtle only) | Live |
| `/sstim/{major.minor.patch}` and `/sstim/{major.minor.patch}/{file.ttl}` | Versioned immutable snapshot root and Turtle files. The version IRI also negotiates: JSON-LD and RDF/XML of the release's version document, and an HTML page for a browser; any other request gets Turtle | Files live; negotiation live since [#6827](https://github.com/perma-id/w3id.org/pull/6827) merged on 2026-10-09 |
| `/sstim/{major.minor.patch}/manifest` | The manifest frozen with a modular release | Generated only for snapshots containing `manifest.json`; absent from `0.12.0` and earlier |
| `/sstim/{major.minor.patch}/manifest.schema.json` | The schema frozen beside a modular release manifest | Generated only for snapshots containing `manifest.schema.json`; absent from `0.12.0` and earlier |

The namespace, Kernel, module, and profile routes negotiate in this explicit
precedence: Turtle when the client names it (`text/turtle` or
`application/x-turtle`), then JSON-LD (`application/ld+json`), RDF/XML
(`application/rdf+xml`), HTML, and finally Turtle again for `*/*` or no
`Accept`. Matching is case-insensitive, and `q=0` ranges are excluded from the
supported-format branches. If no branch matches, the final default reaches
the same destination as that path's browser request, including when the header
refuses HTML and offers no supported alternative. This useful informational
fallback replaces the former `406 Not Acceptable` responses. The
precedence is deterministic server ordering, not full ranking by positive `q`
magnitude, which mod_rewrite cannot do. Turtle leads because it is SSTIM's source
format: until 2026-10-07 JSON-LD came first, so a client that preferred Turtle
but also listed JSON-LD, as Apache Jena does, was handed JSON-LD. `*/*` stays
last because every browser sends it. A client that needs one representation
should still request that media type alone. The manifest and schema are JSON; VoID and frozen Turtle files are
not multi-format. A version IRI negotiates too, but never refuses: JSON-LD and
RDF/XML get the release's version document in those formats, a browser gets the
release's page, and every other request gets the Turtle it always got, because a
permanent identifier must not start answering `406`. Those three are derived at
deploy (`make publish-releases`), never committed. `Header always set Vary "Accept"` is present but does not take
effect on w3id.org redirects; see the note above for why that is bounded rather
than ignored. HTML requests go to human-facing documentation or the
application. The bare root namespace reaches `/namespace/`; the staged
Exposure HTML target is `/namespace/exposure/`. Each explains its namespace
without a fragment and forwards term fragments to the knowledge browser. The
Exposure page qualifies a bare local name as `sstim-ex:` so it cannot select a
term in another namespace that shares its name.

`make export` generates both namespace catalogues from the manifest:
`sstim-namespace.{ttl,jsonld,rdf}` is the Full semantic union, while
`sstim-exposure-namespace.{ttl,jsonld,rdf}` is the Stimulus + Exposure union.
They exist for namespace discovery and must not be used as exact import
closures. Fragment IRIs such as `/sstim#Preset` resolve to the Full catalogue
even when another manifest-owned module owns their statements. The exact
two-class Kernel is `/sstim/kernel`. Likewise, `/sstim/exposure` is the Exposure
namespace catalogue, while `/sstim/module/exposure` retrieves only the exact
Exposure semantic module. Development profiles import it, as they import every
module route, and since ADR 0060 those imports resolve to the released module;
the development closure is assembled from the repository through the manifest. Consumer closures are selected through
`/sstim/profile/{kernel,core,core-plus,full}`.

Each profile entry point is both an OWL ontology and a W3C Profiles Vocabulary
(`prof:`) profile. Its resource descriptors make the authoritative manifest
and, where applicable, the Core or Full SHACL graph discoverable without
silently importing validation policy into the OWL closure.

For modular releases, release preparation gives every profile exact versioned
sibling `owl:imports` and makes `manifest.json` advertise immutable artifact
URLs. `make snapshot` verifies those conditions and copies the prepared
modules, profiles, manifest, and schema byte-for-byte. Thus a frozen profile
cannot acquire later module changes. This applies to future modular snapshots;
the already-published `0.12.0` snapshot remains unchanged and has no frozen
manifest route. The checked snapshot-route region is generated only from files
that actually exist under `static/ontology/<version>/`, including exact
`manifest` and `manifest.schema.json` routes for future modular releases;
unknown versions and artifact names remain 404.

All staged Pages targets—including the Exposure namespace page, both namespace
catalogues, Kernel formats, the exact Exposure module formats, other modules,
profiles, manifest, and schema—must be generated, deployed, and tested before
the corresponding `.htaccess` update is submitted to perma-id. Verify the complete route ×
`Accept` matrix and the `Vary: Accept` response header.

For the target inventory that existed on 2026-08-02, this gate was satisfied:
each then-staged RDF target was confirmed
to return `200` from the then-current publication origin in Turtle, JSON-LD, and
RDF/XML before the perma-id update was opened. It was satisfied again on
2026-08-27 for the move to `https://w3c-cg.github.io/sstim/ontology/`, across the
project HTML, the Graph Navigator, Kernel Turtle, the manifest, generated
reference documentation, a public preset instance, a frozen snapshot catalogue,
and the generated JSON-LD and RDF/XML serializations. The negotiation
matrix and `Vary: Accept` can only be checked once the registry rules are
merged, since w3id.org performs the negotiation; that verification belongs to
the merge, not to this repository.

Audited static catalog routes send RDF clients to the owning instance file,
in Turtle or JSON-LD as negotiated below. Committed public records (presets,
protocols, experiments, evidence records and references) are routed by one
pattern per family
([ADR 0065](../../../decisions/0065-committed-records-resolve-by-family-pattern.md)),
so adding a record needs no registry change. An RDF client receives a document
describing that record alone: its own committed file, or, for families whose
records share files, a record document the build generates under
`ontology/records/`. A name that is no record is redirected to a document
nothing publishes and ends at a `404` from GitHub Pages; no target is ever an
aggregate file that would appear to describe a record it does not contain, and
a path outside a family's grammar stays a `404` here.
`scripts/check-w3id-record-routes.mjs` executes the rules against every
committed record in `make w3id-routes`. Catalog and record routes negotiate in
this order: HTML, Turtle when the client names it, JSON-LD
(`application/ld+json`), then Turtle again for `*/*` or no `Accept`, and
finally the record's browser node. The JSON-LD is the copy
`make export-records` writes beside every instance file and record document at
deploy, compacted with `context.jsonld` and naming it by its persistent IRI. A
client that names Turtle still gets Turtle, so RDFLib, which lists every format
it parses when given none, is unaffected. General live ecosystem namespace rules
send RDF clients to the mutable, live-only `current.ttl` projection. Current
synthetic contract subjects reserve
a `synthetic-*` slug rejected by those rules and are available only through the
direct fixture artifact; there are no fixture-specific routes. HTML requests for
a static catalog or live ecosystem identifier reach **that entity's node in the
knowledge browser** — `/graph/#{prefix}:{local}` — not the project landing page:
an identifier that answers a browser with a landing page tells the reader
nothing about the thing they asked for. Module and profile identifiers instead
reach their generated reference documentation. The bare root namespace reaches
its namespace page; the staged Exposure HTML target applies the same behavior
to `/sstim/exposure`. All three behaviours are pinned in
[`scripts/w3id-negotiation.test.mjs`](../../../../scripts/w3id-negotiation.test.mjs),
which models the rules the way Apache resolves them — the deep links were merged
once (upstream #6393) and lost to a later full-file rewrite because nothing
asserted them. The frozen SSTIM `0.12.0` snapshot remains unchanged.

Dataset membership belongs to the live RDF projection, not the registry
configuration. Adding, correcting, or retracting a record therefore does not
require a person-specific w3id.org rule change. A syntactically valid but
unknown path may reach the aggregate, but it describes no resource unless the
requested IRI occurs as a subject in the current projection. Retraction removes
that subject and its approved public statements; it cannot erase third-party
caches or previously downloaded copies. The mutable projection is not part of
a Zenodo ontology snapshot and carries no archival-consent implication.

Redirect issues: open an issue at
<https://github.com/w3c-cg/sstim/issues>.
