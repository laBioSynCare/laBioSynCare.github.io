#!/usr/bin/env python3
"""Verify Full compatibility with 0.12 outside explicitly recorded migrations.

Compatibility, not identity. Until ADR 0048 this asserted isomorphism, because
the only change it had to police was the modular redistribution (ADR 0043),
which moved terms between files and was required to add nothing. That made
"identical" and "compatible" the same test, and identical was the stricter one.

They stop being the same test the moment the ontology grows. A consumer pinned
to 0.12 is broken by a term that disappears or changes meaning, and is not
broken by a term that appears — so the guarantee is that the baseline *survives*
in the live union, not that the live union is exhausted by the baseline.

The strictness that mattered is kept: every removal and every altered triple
still fails, and a deliberate change must be written into the exception lists
below to pass. Additions are counted and reported rather than accepted silently,
so growth stays visible in CI output.
"""

import json
import os
import re
from pathlib import Path
import sys

from rdflib import BNode, Graph, Literal, Namespace, RDF, RDFS, OWL, URIRef
from rdflib.compare import to_canonical_graph


ROOT = Path(__file__).resolve().parents[1]
ONTOLOGY = ROOT / "static" / "ontology"
BASELINE = ONTOLOGY / "0.12.0"
MANIFEST = ONTOLOGY / "manifest.json"

BASELINE_FILES = (
    "sstim-core.ttl",
    "sstim-vocab.ttl",
    "sstim-shapes.ttl",
    "sstim-alignments.ttl",
    "sstim-patch-studio.ttl",
    "sstim-stimulus.ttl",
    "sstim-exposure.ttl",
    "sstim-ecosystem.ttl",
)

SSTIM = Namespace("https://w3id.org/sstim#")
SSTIM_V = Namespace("https://w3id.org/sstim/vocab#")
SKOS = Namespace("http://www.w3.org/2004/02/skos/core#")
SSTIM_EX = Namespace("https://w3id.org/sstim/exposure#")
SSTIM_ECO = Namespace("https://w3id.org/sstim/ecosystem#")
WD = Namespace("http://www.wikidata.org/entity/")
OLD_CHANNEL_DEFINITION = Literal(
    "A channel within an exposure profile, such as an audio, visual, haptic, "
    "respiratory, olfactory, gustatory, or electromagnetic exposure path.",
    lang="en",
)
NEW_CHANNEL_DEFINITION = Literal(
    "A channel within a stimulus specification or exposure profile, such as an "
    "audio, visual, haptic, respiratory, olfactory, gustatory, or electromagnetic "
    "exposure path.",
    lang="en",
)
OLD_TRACK_SCOPE_NOTE = Literal(
    "Currently parallel to sstim:Voice rather than above it. A voice is the audio "
    "layer of a BSC catalog preset, constrained to four technique types; whether "
    "sstim:Voice should be asserted as a subclass of sstim:AudioTrack is an open "
    "question deferred by ADR 0041 — it becomes clean once Patch Studio control "
    "tracks are renamed to LFO and Permutation, which removes the case where one "
    "name covers both an audible layer and a silent one.",
    lang="en",
)
# ADR 0061 rewrote it again in 0.19.0, when sstim:Voice moved to the BSC
# framework's vocabulary; the 0.13 wording is in its skos:historyNote.
NEW_TRACK_SCOPE_NOTE = Literal(
    "The generic superclass for audio, visual, haptic, and control layers. A "
    "configuration schema may define its own Track subclasses; the BSC framework's "
    "catalog voice, for example, specialises sstim:AudioTrack.",
    lang="en",
)
VALIDATION_HARDENING_NODES = {
    Namespace("https://w3id.org/sstim/shapes#").StimulusSpecificationChannelLinkShape,
    Namespace("https://w3id.org/sstim/shapes#").StimulusSpecificationTargetLinkShape,
}
DOCUMENTED_ALIGNMENT_MIGRATION_TRIPLES = {
    (SSTIM_V.techBinauralBeats, SKOS.exactMatch, WD.Q863539),
    (SSTIM_V.techBinauralBeats, SKOS.relatedMatch, WD.Q863539),
    (SSTIM_V.techMonauralBeats, SKOS.closeMatch, WD.Q6898437),
}

DCTERMS_NS = Namespace("http://purl.org/dc/terms/")

# ADR 0049 rewrote thirteen baseline triples, all of them deliberate narrowings
# recorded in that ADR's Consequences:
#
#   - the five band-to-Wikidata closeMatch assertions, which moved to the named
#     oscillations, where the items actually point (Q2469782 describes "a neural
#     oscillation", not a Hz interval);
#   - the six primary-band scope notes, whose outcome prose became evidence
#     claims on the oscillations or dated knowledge-status assertions recording
#     that no evidence was found;
#   - the scheme description, which called these "neural oscillation frequency
#     bands" when they are frequency ambits; and
#   - the scheme editorial note, which declared the conflation deferred and now
#     records its resolution.
#
# Matched by subject and predicate rather than by exact literal: the ADR
# rewrote these fields wholesale, so pinning the old strings here would only
# have to be updated again the next time the wording is improved.
OSCILLATION_MIGRATION_FIELDS = {
    # alpha10 joined the list when the ADR 0049 lint caught "calming and
    # meditation target" in its scope note — an outcome claim on a delivery
    # target, missed by hand and found by the check.
    (SSTIM_V.alpha10, SKOS.scopeNote),
    (SSTIM_V.delta, SKOS.scopeNote), (SSTIM_V.theta, SKOS.scopeNote),
    (SSTIM_V.alpha, SKOS.scopeNote), (SSTIM_V.smr, SKOS.scopeNote),
    (SSTIM_V.beta, SKOS.scopeNote), (SSTIM_V.gamma, SKOS.scopeNote),
    (SSTIM_V.delta, SKOS.closeMatch), (SSTIM_V.theta, SKOS.closeMatch),
    (SSTIM_V.alpha, SKOS.closeMatch), (SSTIM_V.beta, SKOS.closeMatch),
    (SSTIM_V.gamma, SKOS.closeMatch),
    (SSTIM_V.FrequencyBandScheme, DCTERMS_NS.description),
    (SSTIM_V.FrequencyBandScheme, SKOS.editorialNote),
}

# ADR 0052 widened sstim:hzMin and sstim:hzMax from the single domain
# sstim:FrequencyBand to a union with sstim:StimulationSignal, and generalised
# their definitions from "of the frequency band" to "of a frequency extent".
# A signal needs bounds because noise spans a range rather than sitting at a
# point, and the bound means the same thing on both — which is why one property
# serves rather than a parallel pair.
#
# Four baseline triples are replaced: the domain and the definition of each. The
# widening is additive in effect — every band that stated a bound still states
# it, and check-signal-layer.py asserts that all 17 still do — but the domain
# triple itself is rewritten, so it is recorded here rather than passing quietly.
SIGNAL_EXTENT_MIGRATION_FIELDS = {
    (SSTIM.hzMin, RDFS.domain), (SSTIM.hzMax, RDFS.domain),
    (SSTIM.hzMin, SKOS.definition), (SSTIM.hzMax, SKOS.definition),
    # ADR 0052 also made sstim-ex:hasFrequencyHz the generic parent of a
    # frequency family, which replaced its "carrier or tone frequency"
    # definition and removed owl:FunctionalProperty from it. The removal is the
    # substantive part and it is a weakening: a channel presenting a 200 Hz
    # carrier modulated at 10 Hz has two frequencies, and a functional parent
    # would have entailed 200 = 10. Every existing assertion stays valid; the
    # subproperties carry the functionality that actually belongs to them.
    (SSTIM_EX.hasFrequencyHz, SKOS.definition),
    (SSTIM_EX.hasFrequencyHz, RDF.type),
    # Three definitions replaced 2026-08-17 rather than added, after the
    # definition-coverage gate found them too short to distinguish a term from
    # its sibling: "Perceived taste.", "Perceived smell." and "Delivered across
    # intact skin." Each now says what it is *not* as well as what it is, which
    # is the whole job of a definition in a scheme of near neighbours. The 26
    # definitions added in the same pass are additions and need no exception.
    (SSTIM_EX.modalityGustatory, SKOS.definition),
    (SSTIM_EX.modalityOlfactory, SKOS.definition),
    (SSTIM_V.approachTranscutaneous, SKOS.definition),
    # sstim:durationSeconds gained the word "whole" on 2026-08-18. The
    # second-pass review found two integer durations among nine decimals with
    # nothing recording whether the coarseness was meaningful;
    # sstim:actualDurationSeconds was answered the same day and this one was
    # missed. It is an *intended* duration — chosen by a person or shipped as a
    # preset default — and intent is not authored at sub-second precision, while
    # what actually happened stays decimal in sstim:deliveredDurationSeconds. A
    # replacement rather than an addition, so it is recorded here.
    (SSTIM.durationSeconds, SKOS.definition),
}

XSD = Namespace("http://www.w3.org/2001/XMLSchema#")

# xsd:duration left the ontology on 2026-08-17, and this is a real break for a
# consumer pinned to 0.12 — recorded rather than waved through.
#
# xsd:duration is outside the OWL 2 datatype map because it is only partially
# ordered: P1M and P30D cannot be compared. Its two uses put every Full closure
# in OWL Full rather than OWL 2 DL, which costs DBpedia Archivo's fourth star
# and, more to the point, means a consumer's reasoner may refuse the ontology.
# Declaring the datatype does not help — the violation only changes from
# "undeclared datatype" to "defined datatype in datatype restriction", so the
# datatype had to go rather than be legitimised.
#
# sstim-ex:limitAveragingTime is therefore deprecated (owl:deprecated, with
# dct:isReplacedBy) rather than deleted, and its range axiom is withdrawn so no
# xsd:duration reference survives anywhere in the closure. The replacement is
# sstim-ex:limitAveragingTimeSeconds, an xsd:decimal count of seconds carrying
# its unit in the name per the SSTIM parameter convention. Both public values
# were "PT8H"; both are now 28800.
#
# What a pinned consumer loses is the two averaging-time assertions under the
# old predicate. The deprecation triples point at the replacement, so the
# migration is discoverable from the graph itself.
DURATION_DATATYPE_MIGRATION_TRIPLES = {
    (SSTIM_EX.limitAveragingTime, RDFS.range, XSD.duration),
    (
        SSTIM_EX.limitAveragingTime,
        SKOS.definition,
        Literal(
            "Averaging or reference time over which an exposure limit is "
            "defined (for example an 8-hour dose), as an xsd:duration.",
            lang="en",
        ),
    ),
    (
        SSTIM_EX.limitHearingNiosh,
        SSTIM_EX.limitAveragingTime,
        Literal("PT8H", datatype=XSD.duration),
    ),
    (
        SSTIM_EX.limitUvActinicIec,
        SSTIM_EX.limitAveragingTime,
        Literal("PT8H", datatype=XSD.duration),
    ),
}

SH = Namespace("http://www.w3.org/ns/shacl#")
SSTIM_SH = Namespace("https://w3id.org/sstim/shapes#")

# ADR 0048 rewrote two SelfReport statements rather than adding beside them.
#
# The definition named five fixed values as the report's content and promised
# optional free text that no property supported; the shape message named "report
# value" when a report may now carry qualified observations instead. Both are
# replacements of a baseline triple, so both are recorded here — an unrecorded
# rewrite still fails.
DOCUMENTED_SELF_REPORT_MIGRATION_TRIPLES = {
    (
        SSTIM.SelfReport,
        SKOS.definition,
        Literal(
            "A consent-governed, session-associated self-assessment capturing "
            "subjective affect, focus, sleepiness, quality, and optional free text "
            "at an explicitly identified collection phase.",
            lang="en",
        ),
    ),
    (
        SSTIM_SH.SelfReportShape,
        SH.message,
        Literal("SelfReport must contain at least one report value.", lang="en"),
    ),
    (
        SSTIM_SH.SelfReportShape,
        SH.message,
        Literal(
            "SelfReport must contain at least one observation or report value.",
            lang="en",
        ),
    ),
}

# ADR 0048 added sstim:hasObservation to SelfReportShape's sh:or alternatives, so
# every blank node in that RDF list is restructured. The list is excluded from
# both graphs by reachability rather than by hand, since its members are
# anonymous and their canonical labels move when any one of them changes. The
# alternatives themselves stay covered by the SHACL suites, which execute the
# shape against real data instead of comparing its serialisation.
EXCLUDED_SHAPE_PROPERTY_ROOTS = (
    (SSTIM_SH.SelfReportShape, SH["or"]),
    # ADR 0049 widened two sh:or alternative lists to admit
    # sstim:NeuralOscillationType as an assessment subject, so an evidence
    # assessment can be made about an endogenous rhythm rather than only about
    # something BSC delivers. Adding a third alternative rebuilds the RDF list,
    # which changes the canonical identity of every blank node in it.
    #
    # These two entries exclude the whole sh:property closure of the affected
    # shapes rather than the lists alone, because the lists are nested inside
    # anonymous property blocks and cannot be addressed by name. The cost is
    # that other property changes on these two shapes would also stop being
    # caught here; the benefit is that the shapes remain executed against real
    # data by the SHACL suites, which is a stronger check than comparing their
    # serialisation.
    (SSTIM_SH.AssessmentPropositionShape, SH.property),
    (SSTIM_SH.EvidenceAssessmentClaimShape, SH.property),
    # ADR 0051 tightened the catalog preset and voice property shapes for KR-07:
    # a six-voice ceiling, carriers bounded to the documented [80, 1000] rather
    # than anything above 0, and a Symmetry base note at the documented 80 Hz
    # rather than 50. Every one of those blocks is anonymous, so every triple in
    # it is replaced and its canonical label moves.
    #
    # The same trade as above applies, and more strongly here: these bounds are
    # not merely executed against real data by the SHACL suites, they are read
    # back out of the shapes and compared against the JSON Schema and the
    # documented ranges by `make preset-contract`, which then drives 25
    # adversarial fixtures through them. Comparing their serialisation against a
    # 0.12 baseline would add nothing that check does not do better.
    (SSTIM_SH.BscCatalogPresetShape, SH.property),
    (SSTIM_SH.BinauralVoiceShape, SH.property),
    (SSTIM_SH.MartigliVoiceShape, SH.property),
    (SSTIM_SH.MartigliBinauralVoiceShape, SH.property),
    (SSTIM_SH.SymmetryVoiceShape, SH.property),
    # ADR 0052 added an anonymous union domain to sstim:hzMin/hzMax and new
    # property shapes to sstim-shapes.ttl. Canonical blank-node labelling is a
    # function of the whole graph, so introducing anonymous nodes relabels the
    # sh:or and sh:not structures on the voice shapes even though nothing in them
    # changed. They are excluded by reachability for the same reason the lists
    # above are: their content is executed against real data by the SHACL suites
    # and by check-signal-layer.py, which is a stronger check than comparing a
    # serialisation whose labels move for reasons unrelated to meaning.
    (SSTIM_SH.MartigliVoiceShape, SH["or"]),
    (SSTIM_SH.MartigliBinauralVoiceShape, SH["or"]),
    (SSTIM_SH.VoiceShape, SH.xone),
    # ADR 0064 made a framework one of two ways to be accountable for a sensory
    # stimulation protocol: a published protocol may instead cite the paper that
    # specifies it. ProtocolShape's definedByFramework block loses its minCount
    # and keeps its sh:class check, and the requirement moves to
    # sstim-sh:ProtocolProvenanceShape as an sh:or of the two. The block is
    # anonymous, so all four of its triples are replaced and its canonical label
    # moves.
    #
    # Excluding ProtocolShape's whole sh:property closure would also stop this
    # script noticing a change to its label and description blocks. That is
    # covered instead by scripts/check-protocol-layer.py, which rejects a
    # protocol with neither a framework nor a cited source, one naming an
    # undeclared framework, one citing a source that is not a bibliographic
    # record, and one without a label or a description.
    (SSTIM_SH.ProtocolShape, SH.property),
    # ADR 0073 did the same for implementations and frameworks, two rules from
    # 0.6.0 that only BSC's records could meet. ImplementationShape's
    # implementsFramework block loses its minCount and keeps its sh:class
    # check; FrameworkShape's definesTechnique block does the same, and the
    # requirement of at least one technique moves to an sh:or of
    # definesTechnique and incorporatesTechnique on the shape itself. Both
    # blocks are anonymous, so their triples are replaced and their labels move.
    #
    # What excluding the two closures would stop noticing is covered by
    # src/rdf/adr-0073-any-implementation.test.mjs, run by `make test`: it
    # rejects an implementation without a label or a description, one naming
    # something that is not a framework, a framework naming no technique, and
    # one defining something that is not a technique, and accepts the four
    # records the old rules refused.
    (SSTIM_SH.FrameworkShape, SH.property),
    (SSTIM_SH.ImplementationShape, SH.property),
)

# ADR 0073 widened the implementation definition from "a concrete realization
# of a sensory stimulation framework or protocol" to any concrete means of
# delivering sensory stimulation, whether or not it names a framework or
# protocol. The former wording is kept in the term's skos:historyNote.
ADR_0073_DEFINITION_FIELDS = {
    (SSTIM.SensoryStimulationImplementation, SKOS.definition),
}


# ADR 0050 rewrote the public-claim gate on sstim-sh:BscCatalogPresetShape from a
# single tier test into an eight-clause applicability contract (KR-04). The
# constraint is an anonymous sh:SPARQLConstraint, so every triple in it is
# replaced and its canonical blank-node label moves with it.
#
# It is excluded by what it is rather than by where it sits: the one SPARQL
# constraint on that shape whose query consults requiresEvidenceTierRank. The
# shape's other two SPARQL constraints — the breath-guide count and the
# primary-band containment — stay fully policed, which excluding the shape's
# whole sh:sparql closure would not achieve.
#
# The replacement is not compared here. It is executed against sixteen
# adversarial fixtures by scripts/public-claim-gate-negative.py, which is a
# stronger check than comparing its serialisation.
PUBLIC_CLAIM_GATE_MARKER = "requiresEvidenceTierRank"


# ADR 0061 moved the gate, unchanged, from the BSC catalog shape to
# sstim-sh:PresetShape, which holds it for every preset. The baseline has it in
# the first place and the live graph in the second; exactly one must exist.
PUBLIC_CLAIM_GATE_HOSTS = (SSTIM_SH.BscCatalogPresetShape, SSTIM_SH.PresetShape)


def public_claim_gate_nodes(graph: Graph) -> set:
    """The anonymous SPARQL constraint implementing the public-claim gate."""
    matched = [
        node
        for host in PUBLIC_CLAIM_GATE_HOSTS
        for node in graph.objects(host, SH.sparql)
        if isinstance(node, BNode)
        and any(PUBLIC_CLAIM_GATE_MARKER in str(query) for query in graph.objects(node, SH.select))
    ]
    if len(matched) != 1:
        raise ValueError(
            f"expected exactly one public-claim gate constraint on "
            f"sstim-sh:BscCatalogPresetShape or sstim-sh:PresetShape, found "
            f"{len(matched)}: the gate was renamed, duplicated or deleted, and this "
            f"exception no longer describes it"
        )
    reachable: set[BNode] = set()
    frontier = list(matched)
    while frontier:
        node = frontier.pop()
        if node in reachable:
            continue
        reachable.add(node)
        for _, obj in graph.predicate_objects(node):
            if isinstance(obj, BNode) and obj not in reachable:
                frontier.append(obj)
    return reachable


# ADR 0061 retired six shapes from SSTIM's shapes graph: the BSC catalog preset
# shape and the five catalog voice shapes. They moved, renamed, to the BSC
# framework's own shapes (static/ontology/frameworks/bsc/bsc-shapes.ttl), which
# is not part of any SSTIM release, because they hold one framework's catalog
# rules rather than anything true of sensory stimulation in general.
#
# A consumer pinned to 0.12 that validated BSC catalog data against SSTIM's
# shapes alone loses these constraints; validating against SSTIM's shapes and
# the BSC shapes together restores them, with the generic parts (bands, the
# primary-band rule, the public-claim gate) now held by sstim-sh:PresetShape for
# every preset. The rules themselves are not compared here: `make
# preset-contract` reads their bounds back out and drives adversarial fixtures
# through them, and `make shacl-adr-0061` does the same for the new rules.
ADR_0061_RETIRED_SHAPES = {
    SSTIM_SH.BscCatalogPresetShape,
    SSTIM_SH.VoiceShape,
    SSTIM_SH.BinauralVoiceShape,
    SSTIM_SH.SymmetryVoiceShape,
    SSTIM_SH.MartigliVoiceShape,
    SSTIM_SH.MartigliBinauralVoiceShape,
}


# ADR 0061 also rewrote these baseline fields, every one deliberately.
#
#   - Twenty-five baseline definitions changed. Nineteen depended on BSC, BSC
#     Lab or BioSynCare and lost the dependence: provenance moved to
#     skos:historyNote and policy notes to skos:editorialNote, and an
#     implementation's status left the term record, because status is data
#     carried by scoped knowledge-status assertions. Six describe generic terms
#     whose meaning widened: the breathing period, transition and amplitude now
#     describe tracks as well as session overrides, note count and octave span
#     describe any note sequence, and knowledge scope admits an implementation.
#   - Sixteen domains changed. Thirteen track parameters dropped the deprecated
#     catalog class sstim:Voice from their domains; since sstim:Voice is a
#     subclass of sstim:AudioTrack, a union of the two is the same class, so no
#     entailment is lost. The three session breathing terms widened from
#     sstim:SessionSpecification to tracks as well, as ADR 0040 widened the
#     visual and haptic ones: a weaker entailment, so no earlier assertion
#     changes meaning.
#   - Two shapes changed what they constrain. ControlTrackShape holds the 3 s
#     floor on the generic breathing terms instead of the Martigli ones, and
#     ExposureProfileShape accepts a knowledge status through a scoped
#     assertion as well as directly, because a delivery status can now only be
#     asserted the first way.
#
# Matched by subject and predicate, like the ADR 0049 and 0052 fields above, and
# with the blank nodes of the rewritten domains and shape properties excluded by
# reachability.
ADR_0061_MIGRATION_FIELDS = {
    (SSTIM.FrequencyBand, SKOS.definition),
    (SSTIM.PublicSafeReference, SKOS.definition),
    (SSTIM.requiresEvidenceTierRank, SKOS.definition),
    (SSTIM.composedOfTrack, SKOS.definition),
    (SSTIM.noteCount, SKOS.definition),
    (SSTIM.octaveSpan, SKOS.definition),
    (SSTIM.breathingAmplitude, SKOS.definition),
    (SSTIM.breathingPeriodInitial, SKOS.definition),
    (SSTIM.breathingPeriodFinal, SKOS.definition),
    (SSTIM.breathingTransitionDuration, SKOS.definition),
    (SSTIM_ECO.peerProject, SKOS.definition),
    (SSTIM_ECO.scientificAdvisor, SKOS.definition),
    (SSTIM_EX.KnowledgeStatus, SKOS.definition),
    (SSTIM_EX.KnowledgeStatusScheme, SKOS.definition),
    (SSTIM_EX.hasKnowledgeStatus, SKOS.definition),
    (SSTIM_EX.knowledgeScope, SKOS.definition),
    (SSTIM_EX.capabilityInfraredLightOutput, SKOS.definition),
    (SSTIM_EX.capabilityUltravioletLightOutput, SKOS.definition),
    (SSTIM_EX.limitHearingNiosh, SKOS.definition),
    (SSTIM_EX.limitUvActinicIec, SKOS.definition),
    (SSTIM_EX.mediumUltravioletRadiation, SKOS.definition),
    (SSTIM_V.allFrequencyBands, SKOS.definition),
    (SSTIM_V.cautionUltraSlowBreathing, SKOS.definition),
    (SSTIM_V.modalityAuditory, SKOS.definition),
    (SSTIM_V.temporalAdaptive, SKOS.definition),
}
# GB-06 (2026-10-06): sstim:supportsRelation's definition no longer says the
# alias is "retained as a materialized compatibility alias during 0.7.x". SSTIM's
# own data stopped materializing it in 0.19.0, and that status moved to a
# skos:historyNote; the term, its deprecation and its replacement are unchanged.
GB_06_DEFINITION_FIELDS = {
    (SSTIM.supportsRelation, SKOS.definition),
}
# ADR 0067 (2026-10-30): no definition cites an ADR or an audit finding. 64
# did, 44 of them already in 0.12, such as "(RDF-08, 2026-07-24 audit)" in the
# public definition of sstim:targetsFrequencyBand. Each citation moved to
# rdfs:seeAlso or a skos:historyNote, and the rewording around it changes no
# term's meaning: InterventionalNeuromodulation names the techniques ADR 0034's
# "contrast set" meant, and primaryFrequencyBand says why the primary band has
# to be stated. make definition-coverage now fails on a citation.
ADR_0067_DEFINITION_FIELDS = {
    (SSTIM.definedByFramework, SKOS.definition),
    (SSTIM.targetsFrequencyBand, SKOS.definition),
    (SSTIM.primaryFrequencyBand, SKOS.definition),
    (SSTIM.masterVolume, SKOS.definition),
    (SSTIM.masterBrightness, SKOS.definition),
    (SSTIM.EvidenceModalityTag, SKOS.definition),
    (SSTIM.hasModalityTag, SKOS.definition),
    (SSTIM.supportsRelation, SKOS.definition),
    (SSTIM.citesReference, SKOS.definition),
    (SSTIM.hasEffectDirection, SKOS.definition),
    (SSTIM.hasReviewStatus, SKOS.definition),
    (SSTIM.evidenceOutcome, SKOS.definition),
    (SSTIM.studyPopulation, SKOS.definition),
    (SSTIM.comparator, SKOS.definition),
    (SSTIM.evidenceDate, SKOS.definition),
    (SSTIM.reviewedBy, SKOS.definition),
    (SSTIM.hasPublicClaimLevel, SKOS.definition),
    (SSTIM.InterventionalNeuromodulation, SKOS.definition),
    (SSTIM.SelfDirectedNeuromodulation, SKOS.definition),
    (SSTIM.Neurostimulation, SKOS.definition),
    (SSTIM_V.delta, SKOS.definition),
    (SSTIM_V.theta, SKOS.definition),
    (SSTIM_V.alpha, SKOS.definition),
    (SSTIM_V.smr, SKOS.definition),
    (SSTIM_V.beta, SKOS.definition),
    (SSTIM_V.gamma, SKOS.definition),
    (SSTIM_V.lowDelta, SKOS.definition),
    (SSTIM_V.highDelta, SKOS.definition),
    (SSTIM_V.lowTheta, SKOS.definition),
    (SSTIM_V.highTheta, SKOS.definition),
    (SSTIM_V.lowAlpha, SKOS.definition),
    (SSTIM_V.highAlpha, SKOS.definition),
    (SSTIM_V.alpha10, SKOS.definition),
    (SSTIM_V.lowBeta, SKOS.definition),
    (SSTIM_V.midBeta, SKOS.definition),
    (SSTIM_V.highBeta, SKOS.definition),
    (SSTIM_V.gamma40, SKOS.definition),
    (SSTIM_V.EvidenceModalityScheme, SKOS.definition),
    (SSTIM_V.reviewProvisional, SKOS.definition),
    (SSTIM_V.reviewReviewed, SKOS.definition),
    (SSTIM_V.reviewNeedsUpdate, SKOS.definition),
    (SSTIM_V.modalitySomatosensory, SKOS.definition),
    (SSTIM_V.ModalityApplicabilityScheme, SKOS.definition),
    (SSTIM_V.StudyDesignScheme, SKOS.definition),
    (SSTIM_V.StudyModelScheme, SKOS.definition),
    (SSTIM_V.EvidenceSynthesisTypeScheme, SKOS.definition),
    (SSTIM_V.EvidencePropositionFormScheme, SKOS.definition),
    (SSTIM_V.ScopeMarkerScheme, SKOS.definition),
    (SSTIM_V.ReviewerRelationshipScheme, SKOS.definition),
    (SSTIM_V.IndependenceDeterminationScheme, SKOS.definition),
    (SSTIM_V.ReviewDecisionScheme, SKOS.definition),
    (SSTIM_V.ConflictDisclosureScheme, SKOS.definition),
    (SSTIM_V.NeuromodulatoryEffectCollection, SKOS.definition),
    (SSTIM_V.engagementActiveSelfRegulatory, SKOS.definition),
    (SSTIM_V.stageAtSubject, SKOS.definition),
    (SSTIM_EX.ExposureEffectClaim, SKOS.definition),
    (SSTIM_EX.EffectDimension, SKOS.definition),
    (SSTIM_EX.hasEffectClaim, SKOS.definition),
    (SSTIM_EX.hasKnowledgeStatus, SKOS.definition),
    (SSTIM_EX.concernsEffectDimension, SKOS.definition),
    (SSTIM_ECO.publicationStatus, SKOS.definition),
    (SSTIM_ECO.consentStatus, SKOS.definition),
    (SSTIM_ECO.archivalConsent, SKOS.definition),
    (SSTIM_ECO.purposeArchivalPublication, SKOS.definition),
}
# ADR 0061, completed in the 0.19.0 release review (2026-10-07). The migration
# rewrote the definitions the ADR's census counted, and this review found the
# rest of the same thing by searching every current term's annotations:
#
#   - five definitions still depended on the catalog. Two generic audio-track
#     parameters were defined "for a voice", sstim:referenceKey by the catalog's
#     techDesc field, sstim:ControlTrack named the catalog's signals as "the
#     current kinds", and sstim-v:mechAutonomic was "used for" the Martigli
#     oscillation, which is now its example;
#   - two scope notes named one implementation's pipeline or claimed BSC Lab as
#     the thing a catalogue entry does not promise, and now say "any
#     implementation";
#   - thirteen notes recorded BSC Lab's delivery status, platform support or
#     scope ("not deliverable by BSC Lab", "outside current BSC scope"), which
#     ADR 0061 rule 3 makes scoped data rather than term annotation.
#
# Every term keeps its IRI and meaning. Where a definition lost a dependence,
# its old wording is in a skos:historyNote.
ADR_0061_COMPLETION_FIELDS = {
    (SSTIM.ControlTrack, SKOS.definition),
    (SSTIM.baseFrequency, SKOS.definition),
    (SSTIM.initialVolume, SKOS.definition),
    (SSTIM.referenceKey, SKOS.definition),
    (SSTIM_V.mechAutonomic, SKOS.definition),
    (SSTIM.NeuromodulationTechnique, SKOS.scopeNote),
    (SSTIM.StimulusSpecification, SKOS.scopeNote),
    (SSTIM_V.modalityOlfactory, SKOS.scopeNote),
    (SSTIM_V.modalitySomatosensory, SKOS.scopeNote),
    (SSTIM_V.modalityVestibular, SKOS.scopeNote),
    (SSTIM_V.techAudioTactile, SKOS.scopeNote),
    (SSTIM_V.techElectroconvulsiveTherapy, SKOS.scopeNote),
    (SSTIM_V.techUltrasoundNeuromod, SKOS.scopeNote),
    (SSTIM_V.techDBS, SKOS.editorialNote),
    (SSTIM_V.techElectroconvulsiveTherapy, SKOS.editorialNote),
    (SSTIM_V.techIntrathecalNeuromodulatoryAgentDelivery, SKOS.editorialNote),
    (SSTIM_V.techRepetitiveTMS, SKOS.editorialNote),
    (SSTIM_V.techTACS, SKOS.editorialNote),
    (SSTIM_V.techTDCS, SKOS.editorialNote),
    (SSTIM_V.techVagusNerveStimulation, SKOS.editorialNote),
}
ADR_0061_REWRITTEN_ROOTS = (
    *((prop, RDFS.domain) for prop in (
        SSTIM.carrierFreqLeft, SSTIM.carrierFreqRight, SSTIM.initialVolume,
        SSTIM.panPosition, SSTIM.baseFrequency, SSTIM.beatHz,
        SSTIM.noteDurationFraction, SSTIM.pulseRateHz, SSTIM.noteCount,
        SSTIM.octaveSpan, SSTIM.cycleDuration, SSTIM.breathingPhaseRatio,
        SSTIM.breathingAmplitude, SSTIM.breathingPeriodInitial,
        SSTIM.breathingPeriodFinal, SSTIM.breathingTransitionDuration,
    )),
    (SSTIM_SH.ControlTrackShape, SH.property),
    (SSTIM_SH.ExposureProfileShape, SH.property),
)


def retired_shape_closure(graph: Graph) -> set:
    """Every blank node hanging off a shape ADR 0061 retired."""
    roots = tuple(
        (shape, predicate)
        for shape in ADR_0061_RETIRED_SHAPES
        for predicate in set(graph.predicates(shape))
    )
    return bnode_closure(graph, roots)


def bnode_closure(graph: Graph, roots: tuple[tuple, ...]) -> set:
    """Blank nodes reachable from the given (subject, predicate) starting points."""
    reachable: set[BNode] = set()
    frontier = [
        obj
        for subject, predicate in roots
        for obj in graph.objects(subject, predicate)
        if isinstance(obj, BNode)
    ]
    while frontier:
        node = frontier.pop()
        if node in reachable:
            continue
        reachable.add(node)
        for _, obj in graph.predicate_objects(node):
            if isinstance(obj, BNode) and obj not in reachable:
                frontier.append(obj)
    return reachable


def load(directory: Path, filenames: tuple[str, ...]) -> Graph:
    graph = Graph()
    for filename in filenames:
        path = directory / filename
        if not path.is_file():
            raise FileNotFoundError(path)
        graph.parse(path, format="turtle")
    return graph


def live_files_from_manifest() -> tuple[str, ...]:
    """Resolve the authoritative Full semantic and SHACL source inventory."""
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    full_profiles = [profile for profile in manifest["profiles"] if profile["id"] == "full"]
    if len(full_profiles) != 1:
        raise ValueError(f"manifest must declare exactly one Full profile, found {len(full_profiles)}")

    modules = {module["id"]: module for module in manifest["modules"]}
    full = full_profiles[0]
    module_ids = [*full["modules"], *full["shapeModules"]]
    if len(module_ids) != len(set(module_ids)):
        raise ValueError("Full semantic and shape closures contain duplicate module ids")

    filenames: list[str] = []
    for module_id in module_ids:
        module = modules.get(module_id)
        if module is None:
            raise ValueError(f"Full profile references unknown module {module_id!r}")
        source = (ROOT / module["source"]["path"]).resolve()
        try:
            filename = source.relative_to(ONTOLOGY.resolve())
        except ValueError as exc:
            raise ValueError(
                f"Full module {module_id!r} source is outside static/ontology: {source}"
            ) from exc
        filenames.append(filename.as_posix())
    return tuple(filenames)


# GB-08 (2026-10-06): SSTIM cites its own repository by document. The repository
# moved, from laBioSynCare/laBioSynCare.github.io to w3c-cg/sstim, and every
# citation was pinned from `main` to a release tag or commit at the same time.
# Compared as written, 114 citations of unchanged documents read as lost, so
# both sides compare the document a link cites rather than where it is fetched.
SOURCE_LINK = re.compile(
    r"^https://github\.com/(?:laBioSynCare/laBioSynCare\.github\.io|w3c-cg/sstim)"
    r"(?:/(blob|tree)/[^/]+/(.*))?$"
)


def cited_document(node):
    if isinstance(node, URIRef):
        match = SOURCE_LINK.match(str(node))
        if match:
            kind, path = match.groups()
            return URIRef(f"urn:sstim-source:{kind}/{path}" if kind else "urn:sstim-source:")
    return node


def normalized(
    graph: Graph,
    channel_definition: Literal,
    track_scope_note: Literal,
) -> Graph:
    result = Graph()
    ontology_subjects = set(graph.subjects(RDF.type, OWL.Ontology))
    excluded_bnodes = bnode_closure(graph, EXCLUDED_SHAPE_PROPERTY_ROOTS)
    excluded_bnodes |= public_claim_gate_nodes(graph)
    excluded_bnodes |= retired_shape_closure(graph)
    excluded_bnodes |= bnode_closure(graph, ADR_0061_REWRITTEN_ROOTS)
    for triple in graph:
        subject, predicate, obj = triple
        if subject in ontology_subjects or predicate == RDFS.isDefinedBy:
            continue
        if subject in ADR_0061_RETIRED_SHAPES:
            continue
        if subject in VALIDATION_HARDENING_NODES or obj in VALIDATION_HARDENING_NODES:
            continue
        if subject in excluded_bnodes or obj in excluded_bnodes:
            continue
        # RDF list cells are anonymous plumbing. Their canonical labels are a
        # function of every list in the graph, so adding one union domain
        # anywhere relabels the cells of unrelated sh:or and sh:xone lists, and a
        # relabelled cell reads here as a lost one. Four hand-written exclusions
        # accumulated in this file chasing exactly that, one per release, each
        # naming a shape whose content had not changed.
        #
        # What the cells encode — which terms are in which list — is checked
        # where it means something: module-boundaries validates every union
        # domain and range axiom, and the SHACL suites execute every shape
        # against real data. Comparing the cells themselves only ever detected
        # that a list existed nearby.
        if predicate in (RDF.first, RDF.rest):
            continue
        # An anonymous owl:AllDisjointClasses axiom is identified only by the
        # member list hanging off it, so with list cells excluded its canonical
        # label is unstable for the same reason. The disjointness itself is
        # checked twice over and neither check is a diff: `make reason` runs
        # HermiT across the semantic closure, and the sh:xone constraints mirror
        # each axiom for pyshacl, which runs without OWL inference.
        if predicate == OWL.members or obj == OWL.AllDisjointClasses:
            continue
        if triple in DOCUMENTED_ALIGNMENT_MIGRATION_TRIPLES:
            continue
        if triple in DOCUMENTED_SELF_REPORT_MIGRATION_TRIPLES:
            continue
        if triple in DURATION_DATATYPE_MIGRATION_TRIPLES:
            continue
        if (subject, predicate) in OSCILLATION_MIGRATION_FIELDS:
            continue
        if (subject, predicate) in SIGNAL_EXTENT_MIGRATION_FIELDS:
            continue
        if (subject, predicate) in ADR_0061_MIGRATION_FIELDS:
            continue
        if (subject, predicate) in ADR_0061_REWRITTEN_ROOTS:
            continue
        if (subject, predicate) in GB_06_DEFINITION_FIELDS:
            continue
        if (subject, predicate) in ADR_0067_DEFINITION_FIELDS:
            continue
        if (subject, predicate) in ADR_0073_DEFINITION_FIELDS:
            continue
        if (subject, predicate) in ADR_0061_COMPLETION_FIELDS:
            continue
        if triple == (SSTIM_EX.StimulusChannel, SKOS.definition, channel_definition):
            continue
        if triple == (SSTIM.Track, SKOS.scopeNote, track_scope_note):
            continue
        result.add((subject, predicate, cited_document(obj)))
    return result


def main() -> int:
    live_files = live_files_from_manifest()
    old = normalized(
        load(BASELINE, BASELINE_FILES),
        OLD_CHANNEL_DEFINITION,
        OLD_TRACK_SCOPE_NOTE,
    )
    new = normalized(
        load(ONTOLOGY, live_files),
        NEW_CHANNEL_DEFINITION,
        NEW_TRACK_SCOPE_NOTE,
    )
    old_canonical = set(to_canonical_graph(old))
    new_canonical = set(to_canonical_graph(new))
    lost = sorted(old_canonical - new_canonical, key=str)
    added = len(new_canonical) - len(old_canonical & new_canonical)

    if not lost:
        print(
            "Full-union compatibility: PASS "
            f"({len(old)} baseline triples all survive; {added} added since 0.12; "
            "ownership, ontology metadata, and the documented ADR 0043/0044/0048/0050/0051/0052/0061/0064/0067/0073 "
            "annotation, definition, and SHACL exceptions plus the named 0.14 "
            "alignment migration excluded)"
        )
        return 0

    print("Full-union compatibility: FAIL", file=sys.stderr)
    print(f"  normalized baseline triples: {len(old)}", file=sys.stderr)
    print(f"  normalized modular triples:  {len(new)}", file=sys.stderr)
    print(
        f"  lost or altered since 0.12: {len(lost)} — a consumer pinned to the "
        "baseline would break. Record the change in this script's exception "
        "lists if it is deliberate.",
        file=sys.stderr,
    )
    for triple in lost[: int(os.environ.get("FULL_EQUIVALENCE_SHOW", "20"))]:
        print(f"    {triple!r}", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
