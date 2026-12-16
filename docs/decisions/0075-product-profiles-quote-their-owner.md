# ADR 0075: Product profiles quote their owner and never become SSTIM assertions

**Status:** Accepted · 2026-12-16 · decided under the maintainer's brief in
session, which asked for a product showcase using BioSynCare as the worked
example, "a reusable product-profile template with stable, individually
addressable URLs", no invented product details, and six levels of
representation kept distinct. Changes no term, shape or release. Builds on
[ADR 0062](0062-sensory-stimulation-ecosystem-contributor.md),
[ADR 0073](0073-any-product-device-or-engine-is-an-implementation.md) and the
[implementation publication procedure](../ecosystem/IMPLEMENTATION_PUBLICATION.md).

## Context

A company deciding whether to describe its product in SSTIM needs to see what
such a description looks like. SSTIM's own statement about a product is its
implementation record, and that record states identity only: name,
description, makers, website, platforms, licence and sources. It cannot say
which techniques the product delivers, because
[ADR 0072](0072-scoped-positive-delivery-status.md), which would let it, is
still proposed. An identity record alone shows a reader almost nothing a
product's own website does not.

What a reader wants to see (the senses a product uses, the techniques it
offers, the settings it exposes) is published by the product's owner, not
established by SSTIM. Writing it into RDF would make SSTIM assert it. Leaving it
out would make the example useless. And the three committed records are all
projects of SSTIM's maintainer, so whatever is built for the first one has to
work, unchanged and on the same terms, for a product SSTIM has no tie to.

## Decision

1. **A product profile has two layers that stay apart on every surface.** The
   *record* is SSTIM's committed implementation record. The *reported* layer
   is what the owner publishes: short quotes, each with the public page it
   comes from, and the date the pages were read. The reported layer lives in
   `src/ui/ecosystem/productProfiles.js`, outside the ontology, the releases,
   the live store and every export. Each statement on screen carries a badge,
   "SSTIM record" or "Reported".
2. **Mapping a product's words to SSTIM terms is a curator's reading, marked
   as one.** Each technique, sense or capability the owner names is mapped to
   an SSTIM or framework term and marked `same` (the published definitions
   denote the same thing), `related` (the nearest term, with a note saying how
   it differs), or left unmapped. A mapping never states that SSTIM checked
   delivery, quality or effect, and every page says so.
3. **One page per record, at a path that mirrors its identifier.**
   `https://w3id.org/sstim/implementation/{id}` is `/implementation/{id}/`,
   prerendered from the committed Turtle, with `/implementation/` listing all
   of them in name order. The record is SHACL-validated when the site is built,
   and the build fails if it does not conform. The path lets the page become
   the identifier's HTML target later through the usual w3id procedure.
4. **Six levels, never merged.** Every profile shows, separately: listed from
   a public source; information from the owner and its review state; the
   structured record; validated conformance; independently demonstrated
   integration; scientific evidence of outcomes. Today a profile can reach the
   first four, and the last two read "not yet" until a third party or an
   evidence assessment provides them.
5. **Structured data carries the record alone.** The schema.org JSON-LD in a
   profile page describes identity from the record. No reported technique,
   rating, offer, review or claim reaches it, so a search engine or assistant
   reading the metadata meets only what SSTIM states.
6. **Same terms for every product, no placement.** A profile needs a committed
   record, so the publication procedure and its batch rule govern who gets
   one. Any directory entry with a record shows the same "Product profile"
   badge; the directory orders entries only by the visitor's choice, name by
   default. A profile of a product affiliated with SSTIM's maintainer states
   the affiliation in a disclosure on the page, and its owner review is
   recorded as a self review.
7. **AI demonstrations say what kind of answer they are.** Questions are
   labelled live (computed in the visitor's browser from the live identifier
   or released vocabulary), recorded (a real call to SSTIM Reference, with its
   date, made by `scripts/record-reference-calls.mjs` under a client name the
   usage count excludes), partly answerable, or planned. No text is presented
   as an assistant's reply.

## Alternatives considered

- **Write the reported layer into RDF now.** Rejected: SSTIM would assert what
  a product delivers before ADR 0072 decides how such a statement is scoped,
  and a released claim is hard to retract.
- **A dedicated page for BioSynCare.** Rejected: it would not serve a second
  product, and a page built for one sponsor's product is placement.
- **Profiles from the live ecosystem store.** Rejected for now: real agents
  stay out of git (ADR 0031), and a profile has to be validated and
  prerendered with the site so that crawlers and readers without JavaScript
  get it.

## Consequences

- The worked example is honest about its limits: its owner is SSTIM's
  maintainer, its owner review is pending, and two levels read "not yet".
- When ADR 0072 is decided, the `same` mappings are the candidates for scoped
  delivery statements in records; the `related` and unmapped ones show where
  the vocabulary is thin.
- SSTIM Reference does not search product records. Making it do so is a change
  to the hosted service and its review boundary, not to these pages.
- Adding a profile, the owner's part in it, and the capability matrix of what
  works end to end are kept in
  [PRODUCT_PROFILES.md](../ecosystem/PRODUCT_PROFILES.md).

## Update, 2026-12-17

The three implementation identifiers now send a browser to the profile page
instead of the graph node: the w3id rules mirror, its negotiation and staging
tests and the quality audit changed together, and the upstream w3id.org pull
request is [perma-id/w3id.org#7564](https://github.com/perma-id/w3id.org/pull/7564), opened 2026-12-17. Turtle and JSON-LD are unchanged. The directory and
the records are also published as JSON for software, with the record layer
only, as this ADR decided for JSON-LD
([ADR 0076](0076-sstim-reference-searches-the-directory.md)).
