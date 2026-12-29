# Publishing an implementation record

**Status:** procedure, 2026-12-03. It details step 4 of
[ADR 0062](../decisions/0062-sensory-stimulation-ecosystem-contributor.md) for
implementations and changes no term or shape.

Any product, device, engine, service or practice can be an implementation
([ADR 0073](../decisions/0073-any-product-device-or-engine-is-an-implementation.md)).
This procedure is the same for all of them, whoever owns them, including the
projects of SSTIM's own maintainer. Implementations are committed, released
instance data, so a record is harder to retract than a live ecosystem record,
and the owner reviews it before it is published.

## What a record states

Identity only: a label, a description, who made it, its public address, its
licence where one is published, and the public sources all of these come from
(`dct:source`). It names a framework or protocol only if the owner's own
sources identify one that SSTIM has recorded; a framework record is never
created to give a product one.

It states no technique, capability, delivery or effect. SSTIM has no way to
state which techniques a product delivers until
[ADR 0072](../decisions/0072-scoped-positive-delivery-status.md) is decided,
and none is inferred from a framework the product follows. A record is
therefore useful before then as a stable identifier that other records,
descriptions and people can cite.

## Steps

1. **Listed.** The product is in the
   [stakeholder directory](https://w3c-cg.github.io/sstim/ecosystem/directory/),
   from a public source (ADR 0062, step 1).
2. **Drafted.** The curator drafts the record from public sources only. Its IRI
   is `https://w3id.org/sstim/implementation/{id}`, where `{id}` is the
   product's directory id, never a bare generic word. A person is named only
   after being notified ([ADR 0032](../decisions/0032-visible-pending-status-ecosystem-records.md)).
3. **Reviewed by the owner.** Explain [what the owner gains](OUTREACH_TARGETS.md#what-the-recipient-gains)
   before requesting approval, including when asking about revised wording.
   Keep the benefit in the covering message so the owner can approve the
   exact entry separately. The owner reviews the exact text, and the
   register below records who reviewed it, when, and their relationship to the
   product and to SSTIM's maintainer. When the owner is also the curator or
   SSTIM's maintainer, the review is a self review. It is recorded as one, and
   the record carries a `skos:editorialNote` saying so, because a self review
   checks accuracy but is not an independent check.
4. **Disclosed.** Any affiliation between the owner and SSTIM's maintainer,
   BioSynCare or Æterni Anima is stated in the register and in the record's
   description.
5. **Validated.** The record joins
   `static/ontology/instances/implementations/implementations.ttl`, a
   protected file (CLAUDE.md §3.4), and `make validate` passes.
6. **Routed and released.** Each implementation IRI is listed one by one in the
   w3id rules; there is no pattern for the family yet. Publishing therefore
   means changing the rules mirror in `docs/ecosystem/w3id/sstim/`, its
   negotiation tests (`scripts/w3id-negotiation.test.mjs`) and the quality
   audit's expectations, then one upstream w3id.org pull request. The record
   ships in the next release and resolves once w3id routes it.
7. **Corrected or removed** at the owner's request. A correction amends the
   record; an objection removes it from the next release (ADR 0062, step 3).

## Neutrality: publication in batches

The catalog's three records, BSC Lab, its Patch Studio and BioSynCare, are all
projects of SSTIM's maintainer. So, until an independently owned
implementation has been published, no further implementation affiliated with
him is published except in the same batch as one. Independently owned means
that no owner or maintainer is affiliated with SSTIM's maintainer, BioSynCare
or Æterni Anima. A catalog made only of its maintainer's projects would look
like a showcase rather than a standard's record of a field, and an outside
reader would be right to discount it.

Batches also have a practical reason: one upstream w3id pull request per batch
rather than per product.

**One exception, 2026-12-19.** The `music` library's owner, who is SSTIM's
maintainer, had its record published alone, ahead of any independently owned
record. It is recorded as an exception, not as a change of the rule: every
further affiliated record still waits for a batch with an independently owned
one, and until then the catalog's four records are all his projects, which
the directory and every record's editorial note say.

## Register

| Implementation | Owner | Owner review | Relationship to SSTIM's maintainer | State |
|---|---|---|---|---|
| BSC Lab | Æterni Anima | None recorded: a founding record, written by the maintainer before this procedure | His project | Published |
| Patch Studio | Æterni Anima | None recorded: a founding record, as above | Component of BSC Lab | Published |
| BioSynCare | Æterni Anima | None recorded: a founding record, as above | His product | Published |
| music (Python library) | Renato Fabbri | Self review, 2026-12-19: the owner, who also maintains SSTIM and is the curator, reviewed the exact text before it was committed | He maintains it; it is developed within Æterni Anima, and BioSynCare supports its development | Drafted 2026-12-03; published 2026-12-19, alone, as the exception above |

Since 2026-12-19 every record states its review in a `skos:editorialNote`:
the three founding records that no owner review is recorded, and `music` its
self review.

Since 2026-12-16 every record has a profile page at
`/implementation/{id}/`, and BioSynCare, until then missing from step 1, is
listed in the directory. BioSynCare's page also carries an owner-published
layer, quoted and marked as reported, whose owner review is a pending self
review ([ADR 0075](../decisions/0075-product-profiles-quote-their-owner.md),
[PRODUCT_PROFILES.md](PRODUCT_PROFILES.md)). A profile changes nothing in the
record and does not count toward the batch rule.
