# Product profiles

**Status:** working procedure, 2026-12-16. The decision behind it is
[ADR 0075](../decisions/0075-product-profiles-quote-their-owner.md). Public
pages: the [product example](https://w3c-cg.github.io/sstim/ecosystem/showcase/),
[product records](https://w3c-cg.github.io/sstim/implementation/) and
[integration possibilities](https://w3c-cg.github.io/sstim/ecosystem/integration/).

A product profile is the page a product gets once SSTIM holds an
implementation record for it. It shows SSTIM's record beside what the
product's owner publishes, quoted, sourced, dated and mapped to SSTIM terms,
and it keeps the two apart on every surface.

## What lives where

| Part | File | Who states it |
|---|---|---|
| Identity record (RDF) | `static/ontology/instances/implementations/implementations.ttl`, protected (CLAUDE.md §3.4) | SSTIM, after owner review |
| Owner-published layer | `src/ui/ecosystem/productProfiles.js` | The owner, quoted by the curator |
| Directory listing | `src/ui/ecosystem/stakeholderDirectory.js`, field `implementation` | SSTIM, from a public source |
| One canonical profile object and every view of it | `src/ui/ecosystem/profileModel.js` | Built from the three above |
| Build-time loading, labels and SHACL validation | `src/ui/ecosystem/profileSources.server.js` | |
| Recorded SSTIM Reference calls | `src/ui/ecosystem/recordedReferenceCalls.json`, written by `scripts/record-reference-calls.mjs` | The live endpoint, on the date recorded |
| Pages | `src/routes/implementation/`, `src/routes/ecosystem/showcase/` | |

## Adding a profile

1. **The product has a committed record.** That follows the
   [implementation publication procedure](IMPLEMENTATION_PUBLICATION.md),
   including its batch rule: until an independently owned record is
   published, no further record affiliated with SSTIM's maintainer is (the
   procedure records one exception, `music`, on 2026-12-19).
   Without a record, a product stays a directory entry.
2. **Link the directory entry** by setting its `implementation` to the
   record's IRI. The test in `stakeholderDirectory.test.js` refuses an IRI
   with no committed record.
3. **Draft the owner layer** in `productProfiles.js` from the owner's public
   pages only. Quote rather than paraphrase; give every statement its page;
   set `checked` to the day the pages were read. Map each technique, sense and
   capability to a term from `docs/ontology/TERM_INDEX.md` or a recorded
   framework: `same` only when the published definitions denote the same
   thing, `related` with a note saying how it differs, otherwise no term.
   Keep the wording wellness-framed (CLAUDE.md §3.5); a quoted claim the rule
   forbids is left out, not softened.
4. **Disclose and state the review.** `affiliation` names any tie to SSTIM's
   maintainer, BioSynCare or Æterni Anima; `review` says whether the owner has
   reviewed the exact text, and a review by an affiliated owner is a self
   review.
5. **Run** `npx vitest run src/ui/ecosystem/` and `npm run build`. The tests
   check sources, dates, claim words, mappings and that every mapped term
   resolves to a label and definition in the committed files; the build fails
   if the record does not conform to `sstim-sh:ImplementationShape`.
6. **To feature it** on the showcase, set `SHOWCASE_PROFILE`. Nothing else in
   the showcase names a product.

An owner corrects a profile the way they correct a directory entry: the
"Correct this profile" link opens a prefilled public issue, and the change
ships with the next site update.

## Re-recording the AI answers

`node scripts/record-reference-calls.mjs` calls SSTIM Reference with the
questions in the file and rewrites the JSON with today's date. It sends the
User-Agent `sstim-showcase-recorder/1`, which the endpoint's usage summaries
leave out as SSTIM's own calls. Re-record after a release changes the
vocabulary. The code view's outputs are a profile's `exampleOutputs`, with the
date they were run; re-run the examples and update them at the same time.

## What works end to end

The path a product's information takes, as measured on 2026-12-16. A row that
changed or was read again since carries its own date.

| Step | State | Instrument or reason |
|---|---|---|
| Product information gathered from public pages | Operational | `productProfiles.js`. On 2026-12-23 every quotation and link was compared with its source again: all matched but one, an MCP server the product's public copy no longer names, which was removed |
| Structured identity record in RDF | Operational | `implementations.ttl`; Turtle and JSON-LD at the identifier |
| Techniques the product delivers stated by SSTIM | Planned | [ADR 0072](../decisions/0072-scoped-positive-delivery-status.md) is proposed; profiles quote the owner instead |
| Validation of the record | Operational | SHACL at build time and in `make validate` |
| Validation of the product's own output against an SSTIM profile | Not demonstrated | No product output has been checked |
| Public profile page, prerendered, readable without JavaScript | Operational | `/implementation/{id}/`; smoke test |
| Search-engine metadata | Operational | Title, description, canonical, Open Graph, schema.org JSON-LD, sitemap |
| Knowledge graph | Operational | Graph Navigator `#biosyncare:`; SPARQL example `catalog-implementations` |
| Persistent identifier | Operational | `https://w3id.org/sstim/implementation/biosyncare` negotiates HTML, Turtle and JSON-LD |
| Identifier's HTML target is the profile page | Operational | Live since the upstream w3id.org pull request ([#7564](https://github.com/perma-id/w3id.org/pull/7564)) merged on 2026-12-17; both founding records checked with a browser's `Accept` header on 2026-12-22. `ttm-music` still answers 404 there: its rule is in [#7665](https://github.com/perma-id/w3id.org/pull/7665), open since 2026-12-24 |
| Code against the record (curl, JavaScript, Python) | Demonstrated | Each example ran against the live identifier on 2026-12-16; outputs shown dated |
| Live answer in the visitor's browser | Operational | "Run it now" fetches the identifier (CORS open) and released terms |
| Concept Reference API | Operational for concepts | Product records are not in it; they are served as documents at their identifier |
| Directory and records as data | Operational (2026-12-17) | `/ecosystem/directory/index.json`, written at build; linked from the directory page and llms.txt |
| SSTIM Reference (MCP) answers about terms | Operational | Recorded calls, 2026-12-16 |
| SSTIM Reference answers about products | Operational (2026-12-17) | `sstim_search_directory` is live in SSTIM Reference 0.4.0 and passes the live smoke; a search for "BioSynCare" returns its record and profile page ([ADR 0076](../decisions/0076-sstim-reference-searches-the-directory.md)). It cannot answer which techniques a product delivers (ADR 0072) |
| Browser calls to SSTIM Reference | Not offered, by design | The endpoint refuses a foreign `Origin` on purpose (403) and answers a preflight with 405; changing that is a decision about the hosted boundary |
| ChatGPT | Published listing | Recorded as public, version 0.2.3, on 2026-12-12; the page cannot be checked by script |
| Claude directory | Partially operational | Published 2026-12-12; its public page answers 404; installs from this repository |
| Owner review of the worked example | Pending | Self review, because the owner's group maintains SSTIM |
| Independently demonstrated integration | Not yet | None recorded |
| Scientific evidence of product outcomes | Not in scope of a profile | SSTIM's evidence records assess techniques, never a product |

## Limits worth stating to a reader

- Every committed record belongs to a project of SSTIM's maintainer, so the
  records are a working example, not a picture of the field. The directory is
  the picture of the field.
- A mapping to an SSTIM term says the product uses that word for that thing.
  It does not say SSTIM checked delivery, quality or effect.
- Discovery by search engines and AI systems depends on those systems. Nothing
  here guarantees indexing, ranking or a recommendation.
