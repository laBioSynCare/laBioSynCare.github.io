# ADR 0072 — Scoped positive delivery status for implementation capability discovery

**Status:** Proposed · 2026-12-02 · product-motivated proposal; independent advisory review required.

## Context

ADR 0061 replaced implementation-specific negative delivery statuses with neutral scoped knowledge-status assertions. ADR 0062 permits reviewed products to enter the committed implementation catalog. Framework membership alone does not establish that an implementation uses each technique of that framework. A positive counterpart to `notCurrentlyUsed` would permit capability discovery without treating absence of negative data as a positive assertion.

## Proposed decision

Add a vendor-neutral value, tentatively `sstim-ex:currentlyUsed`, to the existing KnowledgeStatus scheme. Its meaning is that the scoped implementation currently uses the identified subject (as of the assertion date), the plain counterpart of `notCurrentlyUsed`. The status itself says nothing about who reported it, how it was verified, effectiveness, safety, certification, or universal availability.

Use the existing KnowledgeStatusAssertion and KnowledgeStatusActivity pattern (ADR 0027): one identified subject, one controlled status, one as-of date, one named implementation scope, and qualified provenance. The source, responsible agent, date, method and conditions belong to the generating activity; documentation, analysis of a digital rendering and measurement of physical delivery are different methods of establishing a statement, not values of the delivery status.

Reuse the three independent review axes of the existing EvidenceReviewDecision model: reviewer relationship (self, same organization, external, unknown), policy-based independence determination, and decision. A curator's editorial responsibility does not establish independence; external affiliation alone is insufficient. For example, a review of a BioSynCare assertion by its founder is a self review and not independent. An independent measurement must cite the measurement method, conditions and accountable agent; neither an editorial review nor a favorable review decision establishes that measurements occurred.

The existing `reviewsAssessment` relation targets EvidenceAssessmentClaim and must not be used for KnowledgeStatusAssertion as it stands. Prefer a sibling knowledge-status review decision and target relation sharing the existing relationship, independence, conflict-disclosure and decision vocabulary and immutable review pattern. Alternatively, a generalization of the review-decision class and target relation may be considered after checking OWL domains, ranges, SHACL and compatibility. Do not recast delivery status as an efficacy assessment just to reuse the existing relation. Independent review of this proposal should settle the exact representation before any terms are minted.

### Open question for independent review: queryable provenance methods

The existing KnowledgeStatusActivity shape requires a `prov:used` value but does not classify the method. At least three methods have to be told apart:

- **documentation**: what the maker, or another party, states the implementation does;
- **digital rendering**: whether the signal or file the implementation produces contains the stimulus, established by analysing that output;
- **physical delivery**: whether the stimulus reaches a person through stated hardware under stated conditions, established by measurement.

They answer different questions, so they are not levels of one scale, and none implies another. Through loudspeakers both channels reach both ears, so a correctly rendered binaural beat arrives as a monaural one; a delivery measurement holds only for the setup measured; and which method is relevant depends on the question being asked. A query for one method must therefore not accept another, and it cannot tell them apart by inspecting `prov:used` alone. Determine whether an existing controlled method vocabulary can be reused or whether a minimal controlled method classification is needed, with separately identified source, method and conditions. Retain the three review axes independently: a method is not a review outcome, and independence is a policy-based determination, not a synonym for measurement. If the adopted representation supports filtering by method, require explicit method classification and a regression test that excludes assertions established by another method even when they have a favorable independent review. Missing method classification must remain unknown, never read as any method.

Record any material version, platform or configuration scope. Do not copy framework descriptions as proof of product behavior. Unknown remains unknown. Preserve dated assertions and review decisions; corrections supersede earlier revisions rather than overwriting them.

### Shape and test changes required if accepted

The protected development files `static/ontology/sstim-exposure.ttl` and `static/ontology/sstim-shapes.ttl` would need explicit maintainer authorization before any implementation; changes to the review model may also require `static/ontology/sstim-evidence.ttl` and the relevant alignment or shape modules, after the design is settled. Extend the definition of `sstim-ex:KnowledgeStatus` beyond delivery boundaries to include positive delivery statements, and update `sstim-ex:knowledgeScope` to cover the positive status as well as the three existing negative statuses. Define the positive value and review linkage in their owning modules after checking the term index. Update `sstim-sh:DeliveryStatusScopeShape` (which currently enumerates three negative delivery statuses), to include the new positive status and require exactly one IRI scope typed as SensoryStimulationImplementation for delivery assertions. Review compatibility of existing negative records before strengthening the scope rule; migrate only under explicit authorization. Review `sstim-sh:KnowledgeStatusAssertionShape` and the existing qualified activity/provenance constraints, including the review-decision target, reviewer relationship, independence and decision shapes. Keep evidence-assessment-specific constraints intact.

Test the actual new shape coverage with synthetic passing examples and failing mutations: absent or multiple scope, untyped or unresolved scope, missing subject, unresolved subject, undefined status, missing activity, agent or source, review targeting the wrong assertion revision, missing review axes, and a self review falsely represented as independent under the applicable policy. Verify that a vendor statement does not become an independently measured assertion by adding an unrelated curator review. Do not publish or change a frozen release.

Discovery must expose the scope, as-of date, provenance, method and review status and must not infer positive capabilities from framework membership, missing negatives, or a successful structural validation. Discovery infrastructure and adoption tooling are separate changes.

## Alternatives

A direct implementation-to-technique property loses provenance and scope. A second vendor-specific profile duplicates existing terms. Inferring capabilities from the framework gives false positives.

## Consequences

This is a proposal only. The maintainer of SSTIM is also founder of BioSynCare, a commercial product that motivated this proposal. Record an unaffiliated advisory review and the maintainer's response publicly before implementing it, under the coalition safeguards. Apply the same model and review rules to every implementation. [ADR 0073](0073-any-product-device-or-engine-is-an-implementation.md) made any product, device or engine an implementation, whether or not it names a framework or protocol, so the scope rule above excludes none of them. Bibliographic records retain their existing class.

See [ADR 0061](0061-universal-namespaces-carry-no-framework-structure.md), [ADR 0062](0062-sensory-stimulation-ecosystem-contributor.md), [ADR 0027](0027-evidence-claim-family-and-public-claim-gate.md), and [coalition safeguards](../ecosystem/PATCH_STUDIO_CONFORMANCE_AND_NEUTRALITY.md#8-coalition-safeguards).
