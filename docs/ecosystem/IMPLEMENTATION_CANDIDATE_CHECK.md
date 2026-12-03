# Implementation identity candidates and explicit validation context

**Status:** client-tool guidance; the options it describes shipped in `sstim` 0.4.0. This does not add an ontology profile or alter released shapes. Follow ADR 0062's open, uniform ecosystem contribution path: list, record, notify, review, enrich. Contributors may prepare a proposed implementation record for curator review. Publication is a separate decision, made the same way for every product: see [IMPLEMENTATION_PUBLICATION.md](IMPLEMENTATION_PUBLICATION.md).

The Full profile of 0.21.0, the current release, requires an implementation to identify a framework. From 0.22.0 it does not ([ADR 0073](../decisions/0073-any-product-device-or-engine-is-an-implementation.md)): a product, device or engine whose framework is unknown, or which follows none, is an implementation as it stands, and a named framework must still be a declared one. To validate a candidate that names a framework alone, supply the relevant framework/protocol definitions as explicit local context, not the existing implementation catalog. Context cannot contain triples with the candidate's subject or redefine released subjects. Universal term namespaces are derived from the complete release manifest, even when validating a narrower profile. Framework-owned vocabularies outside those namespaces may be supplied explicitly; unresolved fragment references still fail containment. Use sources from a reviewed version or immutable commit. Optional hash pins verify the exact supplied bytes; neither a hash nor successful SHACL establishes that a claimed product or framework exists.

For example, after preparing a synthetic candidate and obtaining the reviewed framework context and its independently recorded digest:

```sh
sstim validate candidate.ttl --profile full --version 0.21.0 \
  --context "$EXPECTED_FRAMEWORK_SHA256:framework.ttl" \
  --implementation-iri https://example.org/products/controller --json
```

The `--context`, `--shapes` and `--implementation-iri` options are new in `sstim` 0.4.0, and earlier releases reject them: `pip install --upgrade sstim`.

Here the context hash is an expected value recorded independently of the file being checked, for instance in a source manifest at a pinned commit. The CLI also accepts plain local paths, recording their actual hashes without claiming independent pinning. Supply additional dependency files with repeated `--context` options. Additional local `--shapes` files are tested separately from the released shape graph. Neither may override normative shapes.

The optional bundled identity shape is a bounded metadata check for a single implementation, not a normative SSTIM profile. It targets the nominated node even when its type is absent. Metadata such as sources, website links and dates is checked when present, not required as a higher bar for newcomers. Use the same checks for any implementation. Under 0.21.0, a generic product without a real implemented framework cannot be forced into this released class; never invent a framework record to pass it, since from 0.22.0 such a product needs none.

Explicit implementation review permits the exact nominated curator-assigned implementation IRI, never a vocabulary term or permission to mint records. Other SSTIM instance references not supplied in context are listed separately, not represented as verified. Required class references still have to satisfy released and supplemental SHACL. The ordinary external validation namespace rule remains in force when no implementation IRI is nominated.

Report the candidate hash, release and profile, module hashes, context and supplemental-shape hashes and results separately. Use the same file locations (or absolute RDF IRIs), input bytes, frozen manifest and tool version to reproduce the semantic validation result. The JSON report is not necessarily byte-identical across machines. Additional shape conformance only means those supplied constraints were satisfied; the caller must select appropriate shapes. No result validates scientific truth, regulatory claims, source authenticity, publication status, or independent product measurements.

## Showing that a tool works with SSTIM descriptions

These checks apply equally to an audio library, a haptic renderer, a light controller and a laboratory stimulus toolkit, with or without an identified framework. They concern the descriptions a tool reads and writes, and they are reported apart from its identity record.

- **What it writes.** Validate each description it produces against an explicitly named frozen release and profile. A pass says the description is well formed, not that any product renders it.
- **What it reads.** Give it a description written independently of it, and record the exact input (by hash), the tool's version, what it produced, and every input it rejected or could not render. A shared description does not imply sample-identical output.
- **What reaches a person.** Physical delivery is a separate measurement, with the hardware and conditions stated. Neither check above establishes it, and no check here establishes an effect on anyone.

Keep the tool's identity, any documentary mapping to SSTIM technique IRIs, observed rendering, measured delivery and efficacy apart; none follows from another. SSTIM has no way yet to record which techniques a product delivers or by which method that was established: that is [ADR 0072](../decisions/0072-scoped-positive-delivery-status.md), awaiting independent review.

## Tests

`make sstim-package` runs the package tests with synthetic candidates against the frozen release. These include missing type, label and framework, unresolved and invented vocabulary references, overlapping context, wrong hash/release, extra shape independence, and the explicit namespace boundary. A synthetic implementation also exercises exact copies of the public BSC framework and its vocabulary from the pinned v0.21.0 Git commit, held as test dependencies outside the ontology inventory. The regression checks independently recorded digests, rejects omitted vocabulary, and accepts complete context. No Git history or network is required to run the test from a repository snapshot. No real product is embedded as a test fixture.
