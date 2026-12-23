# src/rdf — Knowledge Graph Layer

> **Status.** The loader, the query wrapper, the graph and record projections and
> the annotation stores are built and tested. Browser-side SHACL validation
> (`validate.js`), public BSC Lab preset export (`export.js`) and a generated
> instance manifest are still planned.

The RDF subsystem loads the SSTIM ontology, versioned public catalog, approved
live ecosystem projection, and public BSC Lab reference instances into scoped
in-browser N3.js stores and executes SPARQL via Comunica. Applicable SHACL runs
in repository and producer tests today; browser-side validation remains
planned. It must not import, convert, or export the private BioSynCare/BSC
catalog.

---

## Files

```
rdf/
├── namespaces.js        All IRI prefix declarations — single source of truth
├── loader.js            Turtle/TriG/N-Quads → N3.Store (+ ontology/instance URLs)
├── liveEcosystem.js     Address of the external live ecosystem store (ADR 0031)
├── graph.js             Ontology → Cytoscape graph projection (buildGraphElements)
├── query.js             Comunica SPARQL wrapper (lazy-loaded): select/ask/construct
├── unionDefaultGraph.js What a query without GRAPH sees: the authoritative graphs (GB-04)
├── presets.js           SPARQL-driven preset listing (listPresets)
├── protocols.js         Published protocols read into plain objects for /protocols (ADR 0064)
├── recordFamilies.js    Which committed records have a page, and at which path (ADR 0065)
├── recordLabels.js      Short labels for catalog records on the graph canvas
├── userDataIri.js       urn:uuid identifiers for what users create (ADR 0074)
├── validate.js          SHACL validation via rdf-validate-shacl — (planned)
├── export.js            N3.Store → optional public BSC Lab preset JSON — (planned)
└── annotations/
    ├── annotationRdf.js         Validation and RDF projection, shared by both stores
    ├── AnnotationStore.js       Account store (Firestore), and createAnnotationStore
    └── localAnnotationStore.js  On-device store, no account needed
```

---

## `namespaces.js` — single source of truth

**All IRI strings in the codebase are imported from this file.** Never
hardcode namespace strings. Never construct IRIs by string concatenation.

```javascript
import {
  SSTIM,     // https://w3id.org/sstim# (OWL classes + properties)
  SSTIM_V,   // https://w3id.org/sstim/vocab# (SKOS vocabulary)
  SSTIM_SH,  // https://w3id.org/sstim/shapes# (SHACL)
  SSTIM_I,   // https://w3id.org/sstim/inst/ (SSTIM instances)
  BSC_FRAMEWORK_IRI, // https://w3id.org/sstim/framework/bsc
  BSCLAB_IRI, // https://w3id.org/sstim/implementation/bsclab
  BSC_FRAMEWORK, // https://w3id.org/sstim/framework/bsc/ (BSC framework)
  BSC_FRAMEWORK_TECHNIQUE, // https://w3id.org/sstim/framework/bsc/technique/
  BSCLAB_PRESET, // https://w3id.org/sstim/implementation/bsclab/preset/
  OWL, RDF, RDFS, XSD, SKOS, PROV, DCT, FOAF, SH, OA
} from '../rdf/namespaces.js'

// Usage
const FrequencyBand = SSTIM('FrequencyBand')   // → NamedNode
const alpha = SSTIM_V('alpha')                  // → NamedNode
const alphaPreLabel = n3Store.getQuads(alpha, SKOS('prefLabel'), null)
```

Each exported namespace is a factory function returning `N3.DataFactory.namedNode()`.
Never pass raw strings to N3 store operations.

**Turtle prefix alignment** — the prefix strings in `namespaces.js` match the
`@prefix` declarations in all `static/ontology/*.ttl` files. When adding a new namespace
to a TTL file, add the corresponding factory function to `namespaces.js` in the
same commit.

---

## `loader.js`

Parses Turtle files into an N3.Store. The current implementation supports
single-file loading, a manifest-derived Full-profile ontology merge, and a
committed instance inventory for browser loading.

```javascript
import {
  loadOntology,
  loadNavigatorGraph,
  loadStaticKnowledgeGraph,
  loadLiveEcosystem,
  loadTurtle,
  loadMerged,
} from './loader.js'

// Load every module in manifest.json's Full profile, including its Full shapes
const ontologyStore = await loadOntology()

// Graph navigator: terms + versioned catalog + mutable public ecosystem
const { store: navigatorStore, liveStatus } = await loadNavigatorGraph()

// General static queries: ontology + committed non-fixture instances
const knowledgeStore = await loadStaticKnowledgeGraph()

// Explicit live-only opt-in (used by SPARQL)
const { store: liveStore, status } = await loadLiveEcosystem()

// Load one Turtle file
const coreStore = await loadTurtle('/ontology/sstim-core.ttl')

// Merge
const combinedStore = await loadMerged([
  '/ontology/sstim-core.ttl',
  '/ontology/sstim-vocab.ttl'
])
```

In the browser, files are fetched via the Fetch API from the Vite static asset
server. Node.js filesystem loading is deferred to the export/test pipeline.

`ONTOLOGY_URLS` and `ONTOLOGY_SOURCES` are generated from
`static/ontology/manifest.json`: the Full profile's ordered `modules` plus its
associated `shapeModules`. Manifest kebab-case ids remain camelCase public keys
for JavaScript callers (for example, `patch-studio` becomes `patchStudio`). Each
source descriptor retains the manifest's canonical named-graph IRI, title,
roles, and persistent URL. Adding a Full-profile module therefore updates all
browser loaders and the SPARQL source inventory without another hard-coded
file list.

**Named graphs:** all scoped loaders assign canonical
graph IRIs at load time. Ontology modules use `https://w3id.org/sstim/graph/*`;
committed instance files use their SSTIM-scoped graph IRIs. The store's own
default graph stays empty. A query does not need `GRAPH` to reach this data:
`query.js` answers a pattern outside `GRAPH` from the merge of the authoritative
graphs (`unionDefaultGraph.js`). Use `GRAPH ?g { ... }` to ask which source a
statement came from, or to reach annotations and the live ecosystem, which are
visible no other way. Annotations stay in their own named graphs, managed by the
stores in `annotations/`.

**Source boundaries:** `loadNavigatorGraph()` deliberately loads only ontology
and vocabulary terms, the versioned framework/implementation catalog, every
committed record a w3id.org route sends a browser to (presets, protocols,
experiments, evidence records and references, ADR 0065), and the external
approved current-state ecosystem. It excludes sessions and synthetic ecosystem
fixtures, which no route reaches. The live fetch
uses `cache: 'no-store'`, omits credentials/referrer information, and returns an
explicit `available`, `empty`, or `unavailable` status. `loadStaticKnowledgeGraph()`
never fetches live agents or synthetic ecosystem fixtures; SPARQL users must opt
in to the live source.

---

## `query.js`

Wraps Comunica SPARQL execution. **Comunica is lazy-loaded** (about 450 KB gzipped)
to avoid blocking the initial app load.

```javascript
import { select, construct } from './query.js'

// SELECT query — returns array of binding objects
const results = await select(store, `
  PREFIX sstim: <https://w3id.org/sstim#>
  PREFIX skos:  <http://www.w3.org/2004/02/skos/core#>
  PREFIX rdfs:  <http://www.w3.org/2000/01/rdf-schema#>

  SELECT ?preset ?label ?tier WHERE {
    ?preset a sstim:Preset ; rdfs:label ?label .
    OPTIONAL {
      ?claim a sstim:EvidenceAssessmentClaim ;
             sstim:evaluatesSubject ?preset ;
             sstim:hasEvidenceTier ?tier .
    }
  }
  ORDER BY ?label
`)
// results: [{ preset: NamedNode, label: Literal, tier: Literal }, ...]

// CONSTRUCT query — returns RDF quads
const subgraph = await construct(store, `
  PREFIX sstim: <https://w3id.org/sstim#>
  CONSTRUCT { ?s ?p ?o }
  WHERE { ?s a sstim:Preset ; ?p ?o }
`)
```

**SPARQL property paths work** with the dual-typed SKOS/OWL individuals:
```sparql
# All presets targeting alpha or any narrower sub-band
PREFIX sstim:   <https://w3id.org/sstim#>
PREFIX sstim-v: <https://w3id.org/sstim/vocab#>
PREFIX skos:    <http://www.w3.org/2004/02/skos/core#>
SELECT ?preset WHERE {
  sstim-v:alpha skos:narrower* ?band .
  ?preset sstim:targetsFrequencyBand ?band .
}
```

---

## `validate.js` (planned)

> Not yet implemented. SHACL validation currently runs in CI / locally via
> `make validate` (pySHACL); this module is the planned in-browser equivalent.
> The API below is the target.

Runs SHACL validation against `/ontology/sstim-shapes.ttl`. Called before any
public BSC Lab preset export, and exposed as a UI affordance in the annotation
editor.

```javascript
import { validate, ValidationReport } from './validate.js'

const report = await validate(dataStore, shapesStore)

if (!report.conforms) {
  report.results.forEach(r => {
    console.error(
      `SHACL violation: ${r.message}`,
      `  Focus node: ${r.focusNode.value}`,
      `  Path:       ${r.resultPath?.value ?? '—'}`,
      `  Severity:   ${r.severity.value}`
    )
  })
  return null  // do not export invalid data
}
```

SHACL validation is required before any public BSC Lab preset export. No public
preset that fails validation is included in runtime JSON.

---

## `export.js` (planned)

> Not yet implemented. The API and pipeline below are the target. Note this is
> the **catalog** export path; the live Patch Studio uses its own
> `patch-studio-model-3` export, with model-1 and model-2 import compatibility
> (model 2 is the historical first spatial schema; see
> `docs/technical/PATCH_STUDIO.md`).

Optionally generates runtime JSON for public BSC Lab reference presets. This is
not a BioSynCare catalog export; the private BioSynCare/BSC catalog remains
outside this repository.

```javascript
// Run from command line or CI pipeline:
// node src/rdf/export.js

import { exportPresets } from './export.js'

const exported = await exportPresets({
  ontologyPaths: [
    '/ontology/sstim-core.ttl',
    '/ontology/sstim-vocab.ttl'
  ],
  instancePaths: ['/ontology/instances/presets/perform-alpha-10-seed.ttl'],
  shapesPaths:   ['/ontology/sstim-shapes.ttl'],
  outputPath:    'dist/presets.json'
})

console.log(`Exported ${exported.count} presets`)
```

The export pipeline:
1. Loads all ontology and instance files into N3.Store
2. Runs SHACL validation — aborts if any violation
3. Executes a SPARQL CONSTRUCT query that materializes each preset as BSC
   catalog JSON
4. Checks each exported preset against a JSON Schema for that format, which has
   yet to be written — aborts if invalid. (`static/schemas/preset.schema.json`
   is SSTIM's own preset contract, a different format.)
5. Writes `dist/presets.json`

The output format follows the BSC preset JSON format (see
`docs/technical/PRESET_FORMAT.md`). The export is deterministic — given the
same public input files, the output is always the same.

---

## `annotations/`

Manages user annotations as RDF-compatible records in per-user named graphs. The
authoritative ontology store is never modified. `createAnnotationStore(userId)`
picks the store for the deployment, and every caller goes through it:

| Deployment | Signed in | Signed out |
|---|---|---|
| Firebase configured | The account's notes, in Firestore | Reads public notes, writes none |
| No Firebase | On-device notes, in `localStorage` | The same |

Both stores share `annotationRdf.js`, so they cannot disagree on what an
annotation may contain or how it becomes RDF. `localAnnotationStore()` returns the
on-device store whatever the sign-in state, for the instance export.

```javascript
import { createAnnotationStore } from './annotations/AnnotationStore.js'

const store = await createAnnotationStore(userId) // null when signed out

// Add annotation on a specific ontology node; update(id, …) and remove(id) follow
await store.add({
  annotatesNode: SSTIM_V('alpha'),
  annotationType: 'commenting',
  annotationText: 'The alpha-10 subset is what this preset actually targets',
})

// Subscribe to annotations for a node
const unsubscribe = store.subscribeForTarget(SSTIM_V('alpha'), (annotations) => {
  console.log(annotations)
})

// Named graph IRIs: urn:uuid, from userDataIri('private-annotation-graph',
// pseudonym), and PUBLIC_ANNOTATION_GRAPH_IRI for public notes (ADR 0074)
```

Firestore documents carry `targetIri`, `annotationText`, timestamps, and the
authenticated `userId`. Every annotation identifier (the annotation, its
pseudonymous agent and its graph) is derived during RDF export rather than
stored in a document, and none is minted in SSTIM's namespace
([ADR 0074](../../docs/decisions/0074-users-data-is-never-minted-in-sstims-namespace.md)).
Either store's `serialize()` writes those records as Turtle using the
W3C Web Annotation vocabulary. The default graph is never modified, and
`annotationRdf.graph.test.js` fails if a triple reaches it.

---

## Namespace quick reference

| Prefix | IRI | Content |
|---|---|---|
| `sstim:` | `https://w3id.org/sstim#` | OWL classes + properties |
| `sstim-v:` | `https://w3id.org/sstim/vocab#` | SKOS vocabulary individuals |
| `sstim-sh:` | `https://w3id.org/sstim/shapes#` | SHACL shapes |
| `sstim-i:` | `https://w3id.org/sstim/inst/` | Generic SSTIM instances |
| `sstim-ref:` | `https://w3id.org/sstim/ref/` | Public-safe references |
| `sstim-eco:` | `https://w3id.org/sstim/ecosystem#` | Ecosystem-record OWL module terms |
| `sstim-ecosystem:` | `https://w3id.org/sstim/ecosystem/` | Programme identities in the static catalog ([ADR 0047](../../docs/decisions/0047-programme-identity-path.md)) |
| `sstim-ecosystem-record:` | `https://w3id.org/sstim/ecosystem-record/` | Relationship, activity and role records in the mutable live projection |
| `bsc-fw:` | `https://w3id.org/sstim/framework/bsc/` | BSC framework |
| `bsc-fw-tech:` | `https://w3id.org/sstim/framework/bsc/technique/` | BSC framework technique instances |
| `bsc-v:` | `https://w3id.org/sstim/framework/bsc/vocab#` | BSC framework vocabulary: voices, preset groups, Martigli parameters (ADR 0061) |
| `bsc-sh:` | `https://w3id.org/sstim/framework/bsc/shapes#` | BSC framework SHACL shapes |
| `bsclab:` | `https://w3id.org/sstim/implementation/bsclab/` | BSC Lab implementation scope |
| `bsclab-preset:` | `https://w3id.org/sstim/implementation/bsclab/preset/` | BSC Lab preset instances |
| `bsclab-evidence:` | `https://w3id.org/sstim/implementation/bsclab/evidence/` | BSC Lab evidence-chain instances |
| `biosyncare:` | `https://w3id.org/sstim/implementation/biosyncare/` | Reserved public-safe BioSynCare implementation scope |
| `biosyncare-preset:` | `https://w3id.org/sstim/implementation/biosyncare/preset/` | Reserved only; private BioSynCare catalog presets are not loaded by BSC Lab |
