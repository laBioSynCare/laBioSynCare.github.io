# ADR 0073: Any product, device or engine can be an implementation

**Status:** Accepted · 2026-12-03 · decided under the maintainer's delegation in
session ("Do as you deem suitable about these limitations. We should be able to
incorporate arbitrary products, hardware, software, companies, techniques", then
"you have my go-ahead to edit any file in the repo"). Amends
[ADR 0007](0007-framework-protocol-implementation.md) and
[ADR 0033](0033-framework-scope-and-generic-technique-deduplication.md), and
changes what the scope rule proposed in
[ADR 0072](0072-scoped-positive-delivery-status.md) admits.

## Context

SSTIM describes a field, so it has to be able to record whatever delivers
sensory stimulation in it: applications, devices, libraries, services, manual
practices, and the companies and people behind them. Synthetic records run
against the development shapes on 2026-12-03
(`src/rdf/adr-0073-any-implementation.test.mjs`) showed four kinds it could not:

| Record | Rejected by |
|---|---|
| a hardware device with no framework or protocol named | `sstim-sh:ImplementationShape`: at least one `sstim:implementsFramework` |
| a general-purpose engine that renders whatever protocol its user writes | the same |
| a device built for one published protocol, with no framework | the same |
| a product of a framework that applies techniques others defined and originates none | `sstim-sh:FrameworkShape`: at least one `sstim:definesTechnique` |

Both rules arrived with 0.6.0 (commit `8ff91f2c`, 2026-07-10), when every
framework, protocol and implementation in the repository was BSC's.
[ADR 0064](0064-published-protocols-schedules-arms-and-control-laws.md) found
the protocol twin of the first rule, "the requirement dated from 0.6.0, when
every protocol in the repository was BSC's", and replaced it; the
implementation rule was not revisited. It also contradicted the class's own
definition and ADR 0007, both of which say an implementation realizes "a
framework or protocol". ADR 0033 then reserved `definesTechnique` for
originated techniques and added `incorporatesTechnique` for the rest, but left
the framework shape requiring an originated one, which BSC satisfies and a
framework built from existing techniques cannot.

The words "framework" and "protocol" are generic enough that almost anything
has one in some sense. In SSTIM they name identified artifacts a product is
accountable to, so a product that names none is almost always a product whose
framework nobody has identified. Requiring one leaves two outcomes: invent a
framework record in someone else's name, which ADR 0064 rejected for protocols,
or leave the product out.

The question came up in review of ADR 0072, whose proposed scope rule requires
a delivery assertion's scope to be one `sstim:SensoryStimulationImplementation`.
Under the old shape that rule would have let only framework-bound products
carry a delivery status.

## Decision

**1. An implementation is any concrete means of delivering sensory
stimulation.** Its definition now reads: "A concrete means of delivering
sensory stimulation, represented in SSTIM by the implementation identity and
metadata: software, hardware, a device, a service, a mechanical or manual
practice, or a hybrid. It may realize an identified framework or protocol,
stated with sstim:implementsFramework or sstim:implementsProtocol; a record that
states neither says nothing about whether it follows one." A scope note names
general-purpose engines and products whose framework is unidentified, and
points to the preset and responsibility relations. A history note keeps the
former wording.

**2. `sstim-sh:ImplementationShape` no longer requires a framework.** A
framework that is named must still be a declared one. A label and a
description remain required, and an implementation is still never also typed
as the organization or person responsible for it.

**3. A framework must name at least one technique, defined or incorporated.**
`sstim-sh:FrameworkShape` accepts `sstim:definesTechnique` or
`sstim:incorporatesTechnique`. The requirement itself stays: naming the
stimulation techniques it governs is what makes a body of principles a
stimulation framework.

**4. What already worked, stated so it is not re-derived:**

- Companies and people are ecosystem agents, related to their products by
  `sstim-eco:ImplementationResponsibility` and never typed as the product.
- A protocol is accountable to a framework or to a published source
  (ADR 0064). A product's own documentation page is a published source,
  recorded as a `sstim:BibliographicReference` with a title and a resolvable
  URL.
- Any technique can be recorded with its delivery medium, modality and
  temporal structure; a framework may define new ones in its own namespace
  ([ADR 0061](0061-universal-namespaces-carry-no-framework-structure.md)).
- Hardware requirements are `sstim-ex:DeviceCapability` values.

**5. The knowledge browser's catalog query lists implementations that state no
framework,** and looks a framework's name up only where one is stated.

## Consequences

**Nothing becomes invalid.** Both shape changes only relax constraints and the
definition widens; no OWL axiom changes, so no entailment does. Frozen releases
keep their rules: `sstim validate --version 0.21.0` still requires a framework.

**Catalog admission is unchanged.** The review of
[ADR 0062](0062-sensory-stimulation-ecosystem-contributor.md) still decides
which products enter the committed catalog; the shapes stop deciding it by
framework.

**ADR 0072.** Its proposed scope rule now excludes no product, and its sentence
"General-purpose products that realize no stimulation framework or protocol
require a separate modeling decision" is answered here.

**Not done: neuromodulation devices.** `sstim:implementsProtocol` takes
`sstim:SensoryStimulationProtocol` values, and `sstim:NeuromodulationProtocol` is
a `sstim:StimulationProtocol` but not a sensory one, so a tDCS device cannot
name its protocol, and the class name itself says sensory stimulation. Widening
the published range would remove an entailment 0.21.0 data has; ADR 0033 chose
an additive property in the same position. That needs a decision of its own,
tracked in `TODO.md`.

**Disclosure.** The question arose while reviewing ADR 0072, which BioSynCare
motivated, and the `music` Python library, which SSTIM's maintainer wrote and
BioSynCare supports. This decision mints no term and excludes no one: it widens
who can be recorded, and the BSC records, BioSynCare's among them, qualified
before it. The coalition safeguards ask for unaffiliated review of a
product-motivated shared term, and there is none here; the change is still
pointed out to the ADR 0072 reviewer.

## Alternatives considered

**Require a framework or a protocol.** It matches the old definition's wording,
but excludes engines and products whose framework is unknown, and invites
invented records.

**A new class for products or engines beside this one.** Two classes for one
kind of thing, a split catalog, and a new term to review.

**Keep the definition and add a scope note.** A scope note would contradict its
own definition.

**Drop the framework's technique requirement altogether.** A framework record
that names no stimulation technique would say nothing about stimulation.
