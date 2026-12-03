# SSTIM term index

**Generated — do not edit.** `make term-index` rebuilds it from the manifest-owned modules; `make term-index-check` fails if it is stale, and runs in `make validate`.

This exists to be grepped before concluding that SSTIM lacks a term. It was added after three consecutive claims that a term was missing when it was not — the generic `sstim:composedOfTrack`, `sstim-ex:perceivedModality`, and the per-rendering rate properties on a stimulus channel. Eighteen modules is more than anyone reliably searches by hand.

182 classes · 372 properties · 645 concepts · 18 modules · 76 of them deprecated

A deprecated term is still listed, marked, with what replaces it. Terms ADR 0061 moved out of SSTIM point at the BSC framework vocabulary (`bsc-v:`, in `static/ontology/frameworks/bsc/`), which is not part of SSTIM and is not indexed here.

## Classes

| Term | Module | Subclass of | Definition |
|---|---|---|---|
| `sstim-eco:AmendmentActivity` | ecosystem | sstim-eco:EngagementActivity | An operational activity recording that an ecosystem relationship was amended, with the revision chain expressed using PROV. Invalidated values and… |
| `sstim-eco:ConsentDecisionActivity` | ecosystem | sstim-eco:EngagementActivity | An activity recording a controlled consent outcome for one relationship and purpose. Raw consent evidence remains private and is not represented by… |
| `sstim-eco:EcosystemAgent` | ecosystem |  | A person or organization active in, or relevant to, the field of sensory stimulation, recorded in the SSTIM ecosystem. Instances are additionally… |
| `sstim-eco:EcosystemPurpose` | ecosystem |  | A controlled purpose for which an ecosystem relationship or engagement activity is recorded, such as public discovery, attribution, outreach, or… |
| `sstim-eco:EcosystemRelationship` | ecosystem |  | A named, qualified record binding exactly one ecosystem agent to one target, relationship type, purpose, source set, curator, and review history so… |
| `sstim-eco:EngagementActivity` | ecosystem |  | A named activity recording one lifecycle event for one ecosystem relationship, with a purpose, controlled outcome, timestamp, and responsible agent.… |
| `sstim-eco:EngagementOutcome` | ecosystem |  | A controlled minimal outcome of an ecosystem engagement activity. Positive admission outcomes may appear in the public current-state graph; negative… |
| `sstim-eco:ImplementationResponsibility` | ecosystem | sstim-eco:EcosystemRelationship | A qualified relationship identifying a person or organization that develops, publishes, maintains, provides, operates, hosts, or funds a specific… |
| `sstim-eco:ImplementationResponsibilityType` | ecosystem | sstim-eco:RelationshipType | A controlled relationship type identifying how a person or organization is responsible for a sensory-stimulation implementation, such as developer,… |
| `sstim-eco:NotificationActivity` | ecosystem | sstim-eco:EngagementActivity | An activity recording that notification about an ecosystem relationship was sent or failed, without publishing its channel, address, or message. |
| `sstim-eco:OrganizationMembership` | ecosystem | sstim-eco:EcosystemRelationship | A sourced, time-qualified relationship in which a person is a member of an organization in an identified ORG role. The member and organization also… |
| `sstim-eco:PublicationDecisionActivity` | ecosystem | sstim-eco:EngagementActivity | An activity recording whether a qualified ecosystem relationship is approved or withheld for publication under its declared purpose. In a public… |
| `sstim-eco:RelationshipType` | ecosystem |  | A controlled category describing how an ecosystem agent relates to sensory stimulation or to SSTIM (e.g. contributor, stakeholder, cited author).… |
| `sstim-eco:ResponseActivity` | ecosystem | sstim-eco:EngagementActivity | An activity recording a controlled response outcome for an ecosystem relationship without publishing response text or private evidence. Only… |
| `sstim-eco:WithdrawalActivity` | ecosystem | sstim-eco:EngagementActivity | An operational activity recording a removal request or consent withdrawal for one qualified ecosystem relationship. The event is retained in the… |
| `sstim-ex:AudioNoiseColor` | exposure | sstim-ex:StimulusPattern | Controlled vocabulary class for named audio-noise color conventions. Names vary across communities and should be defined by spectral slope when… |
| `sstim-ex:BiohackingContext` | exposure | sstim-ex:ExperimentContext | Experiment context for exploratory self-observation, sensory experimentation, or non-clinical biohacking practice. |
| `sstim-ex:BodyPlacement` | exposure |  | Controlled vocabulary class for where a device, medium, or exposure is placed on, in, or near the body. |
| `sstim-ex:BoundaryApplicabilityStatement` | exposure |  | A reasoned statement that a named comfort or safety boundary or exposure limit applies to a profile or channel. An applicability judgment, not an… |
| `sstim-ex:ComfortBoundary` | exposure |  | A boundary or caution condition for comfort, discomfort, awareness, fatigue, or risk during an exposure. |
| `sstim-ex:DeviceCapability` | exposure |  | Controlled vocabulary class for hardware or environmental capabilities required to deliver, separate, sense, or shape an exposure. |
| `sstim-ex:EffectDimension` | exposure | sstim:EvidenceOutcomeConcept | Controlled vocabulary class for comfort, risk, perception, and physiological dimensions that a hypothesis, research question, design objective, or… |
| `sstim-ex:ExperimentContext` | exposure |  | Information artifact describing the local context of an exploratory protocol or exposure example. |
| `sstim-ex:ExploratoryProtocol` | exposure |  | Non-clinical protocol used to explore an exposure idea, capability boundary, or perceptual hypothesis without asserting treatment, diagnosis, cure,… |
| `sstim-ex:ExposureDesignObjective` | exposure |  | A desired delivery capability or experience that does not predict an observed effect. Any empirical expectation belongs in a separate hypothesis. |
| `sstim-ex:ExposureEffectClaim` | exposure | sstim:EvidenceClaim | **deprecated** → `sstim-ex:BoundaryApplicabilityStatement`, `sstim-ex:ExposureDesignObjective`, `sstim-ex:ExposureHypothesis`, `sstim-ex:KnowledgeStatusAssertion`, `sstim-ex:PlannedOutcomeSpecification`, `sstim-ex:ProtocolRequirement`, `sstim-ex:ResearchQuestion`. Deprecated: this class mixed hypotheses, questions, boundary applicability, requirements, design objectives, planned outcomes, and status assertions… |
| `sstim-ex:ExposureHypothesis` | exposure |  | A testable proposition asserting an expected relation, difference, or direction for an exposure. Not evidence: it carries no tier, direction, basis,… |
| `sstim-ex:ExposureLimit` | exposure |  | A quantified safety limit for an exposure, such as a maximum flash frequency, a sound-level dose, or an optical-radiation exposure boundary. An… |
| `sstim-ex:ExposureMeasurementRequirement` | exposure | sstim-ex:ProtocolRequirement | A protocol requirement identifying the exposure quantities and sensor capability that must be measured or recorded. |
| `sstim-ex:ExposureProfile` | exposure |  | Information artifact describing how one exploratory or operational stimulation exposure is delivered, perceived, placed, bounded, and interpreted. |
| `sstim-ex:KnowledgeStatus` | exposure |  | Status vocabulary distinguishing known SSTIM patterns, hypotheses, unknowns, and lack of known SSTIM evidence, together with the delivery boundaries… |
| `sstim-ex:KnowledgeStatusActivity` | exposure |  | The PROV activity that generates a knowledge-status assertion, recording time, method/corpus revision, and a qualified responsible agent/role. |
| `sstim-ex:KnowledgeStatusAssertion` | exposure |  | An immutable, scoped, dated assertion assigning an existing controlled KnowledgeStatus value to an identified subject: exactly one subject link, one… |
| `sstim-ex:OnsetIntervalDistribution` | exposure |  | Controlled vocabulary class for the probability distribution the intervals between successive pulse onsets are drawn from, for a channel whose… |
| `sstim-ex:PerceivedModality` | exposure |  | Controlled vocabulary class for the sensory, perceptual, behavioral, interoceptive, or social-perceptual channel engaged by an exposure. |
| `sstim-ex:PerceptualGain` | exposure |  | A perceived capability, salience, immersion, or access gained by an exposure setup. |
| `sstim-ex:PerceptualLoss` | exposure |  | A perceived field, awareness, comfort, capability, or certainty lost or reduced by an exposure setup. |
| `sstim-ex:PhysicalDeliveryMedium` | exposure |  | Controlled vocabulary class for the physical medium, energy, material, or environmental interface through which a stimulus or exposure reaches a… |
| `sstim-ex:PlannedOutcomeSpecification` | exposure |  | A dimension and collection/comparison plan for an exposure — what would be collected and compared, not an observation result. |
| `sstim-ex:ProtocolRequirement` | exposure |  | A reproducibility, measurement, context, or study-design requirement constraining a protocol, profile, or channel. |
| `sstim-ex:ResearchQuestion` | exposure |  | An open question about an exposure that asserts no expected result. |
| `sstim-ex:StimulusChannel` | stimulus |  | A channel within a stimulus specification or exposure profile, such as an audio, visual, haptic, respiratory, olfactory, gustatory, or… |
| `sstim-ex:StimulusChannelRole` | exposure |  | A controlled category for the part a stimulus channel plays in an exposure: an intended causal intervention path, an associated concomitant… |
| `sstim-ex:StimulusPattern` | exposure |  | Controlled vocabulary class for temporal, spatial, color, or stochastic stimulus patterns. |
| `sstim-ex:VisualNoiseType` | exposure | sstim-ex:StimulusPattern | Controlled vocabulary class for visual noise, visual field, and simple visual stimulus types. |
| `sstim:ArmAllocation` | technique |  | A controlled information category for how a protocol's subjects meet its arms: each subject receives every arm in turn, or each receives one. |
| `sstim:AssessmentProposition` | evidence |  | One immutable, atomic, independently assessable proposition evaluated by an evidence assessment: exactly one subject, one outcome concept, one… |
| `sstim:AssessmentScope` | evidence |  | The explicit modality, population/model, intervention/context, and comparator scope of an assessment proposition. Every axis carries a named value… |
| `sstim:AudioTrack` | configuration | sstim:Track | A track whose output is audible: an isochronic tone, a binaural carrier pair, a plain carrier, noise, a drone, or a sample. |
| `sstim:BibliographicReference` | evidence |  | A bibliographic record of a published source. Being recorded implies neither endorsement nor permission to quote, reproduce, or display the source. |
| `sstim:BinauralVoice` | patch-studio | sstim:Voice | **deprecated** → `bsc-v:BinauralVoice`. Two sine tones at slightly different frequencies (fl, fr) presented dichotically to produce a perceived beat at \|fr - fl\| Hz. |
| `sstim:CanonicalSensoryTransductionAccessRoute` | neuromodulation | sstim:NeuralAccessRoute | A neural access route that engages canonical sensory receptor transduction and afferent processing. This is the route value that distinguishes the… |
| `sstim:CautionSeverity` | common |  | A controlled ordinal category for prioritizing a caution tag in user interfaces and validation. Severity describes the response required by the… |
| `sstim:CautionTag` | common |  | A safety or usage advisory flag attached to a preset, signalling conditions under which the preset may be unsuitable (e.g. photosensitivity risk,… |
| `sstim:ClaimDirection` | evidence |  | Whether a body of evidence supports, is mixed on, is inconclusive about, or refutes the asserted relation. |
| `sstim:ComparatorDescriptor` | evidence |  | An identified description of the comparison condition (for example sham, no-stimulus, baseline, or alternative frequency) referenced by an… |
| `sstim:ConflictDisclosure` | evidence |  | A record of declared conflicts of interest for a review, including the explicit declaration that no conflict was declared. |
| `sstim:ControlLaw` | stimulus |  | The rule an adaptive stimulus specification follows to decide, from a signal measured in the subject, what to deliver and when: which signal it… |
| `sstim:ControlTrack` | configuration | sstim:Track | A track that produces no sensory output of its own and instead supplies a time-varying control signal modulating parameters of other tracks, such as… |
| `sstim:DeliberateSelfRegulation` | neuromodulation |  | A deliberate process in which an individual attempts to regulate their own neural, physiological, or affective state, whether or not an external… |
| `sstim:DeliveryStage` | common |  | A controlled information category naming where in the chain from a system's settings to the subject's perception a stated magnitude holds:… |
| `sstim:EffectDirection` | evidence |  | The direction of the measured outcome (increase, decrease, or no change). Wellness-neutral; describes what was measured, not a health claim. |
| `sstim:EntrainmentBasedTechnique` | technique | sstim:SensoryStimulationTechnique | A Sensory Stimulation technique whose primary proposed mechanism involves frequency-following responses, phase-locking, or oscillatory coupling… |
| `sstim:EvidenceAssessmentActivity` | evidence |  | The PROV activity that generates an evidence assessment revision. It used every qualified basis, its sources, and the immutable rubric/method… |
| `sstim:EvidenceAssessmentClaim` | evidence | sstim:EvidenceClaim | A versioned, immutable assessment of an identified evidence basis about one atomic bounded proposition. The sole concrete evidence-bearing class:… |
| `sstim:EvidenceBasis` | evidence |  | One qualified contribution of a single source to an evidence assessment, carrying source-level modality, intervention, study design,… |
| `sstim:EvidenceClaim` | evidence |  | Compatibility superclass of evidence assessments. Direct instantiation is rejected by SHACL: every instance must carry a concrete evidence subtype… |
| `sstim:EvidenceModalityTag` | evidence |  | **deprecated** → `sstim:basisIntervention`, `sstim:basisModalityApplicability`, `sstim:basisSensoryModality`, `sstim:basisStudyModel`, `sstim:basisSynthesisType`. Deprecated: the tag conflated sensory modality (AUD, AV, VIS, TACTILE, MULTISENSORY), intervention (BREATH), study model (PRECLINICAL), and… |
| `sstim:EvidenceOutcomeConcept` | evidence |  | A controlled endpoint, response, or mechanism category used to identify what a proposition or reported source result is about. It is a category, not… |
| `sstim:EvidencePropositionForm` | evidence |  | The logical form of an assessment proposition: bounded relation, bounded null result, scoped search finding, or universal absence. Universal-absence… |
| `sstim:EvidenceReviewActivity` | evidence |  | The PROV activity that reviews exactly one assessment revision under a named rubric/policy revision and generates an immutable evidence review… |
| `sstim:EvidenceReviewDecision` | evidence |  | An immutable review decision about one assessment revision: reviewer relationship, independence determination, and decision are independent axes. A… |
| `sstim:EvidenceSearchActivity` | evidence |  | The PROV activity that executes an evidence search and generates an immutable evidence search record, with execution times and a qualified… |
| `sstim:EvidenceSearchRecord` | evidence |  | An immutable, reproducible record of a literature/evidence search: sources, exact query, coverage dates, eligibility criteria, result count, and… |
| `sstim:EvidenceSynthesisType` | evidence |  | The synthesis level of an evidence source: primary study, narrative review, systematic review, meta-analysis, literature review, or tutorial. A… |
| `sstim:EvidenceTierValue` | evidence |  | A classification of empirical support strength for a specific stimulation claim, accounting for study quality, result consistency, modality match,… |
| `sstim:ExperienceOnsetPhase` | session |  | A controlled category locating when an unwanted experience began, relative to the session. |
| `sstim:ExperiencePersistence` | session |  | A controlled category recording how long an unwanted experience lasted, as the participant described it. |
| `sstim:ExperienceResolution` | session |  | A controlled category recording the state an unwanted experience reached. |
| `sstim:ExperienceResponseAction` | session |  | A controlled category recording what the participant did in response to an unwanted experience. |
| `sstim:FrequencyBand` | common |  | An information entity describing a named Hz range used in protocol design for targeting and evidence classification. An operational design category,… |
| `sstim:FrequencyBandGroup` | common |  | A named collection of frequency bands used as a SKOS scheme root or aggregate grouping concept. Not a band with a specific Hz range; used for SKOS… |
| `sstim:GovernedResearchOutput` | evidence |  | A versioned study record, dataset revision, or analysis output admitted as an evidence source. Requires exactly one source-governance record; an… |
| `sstim:HapticTrack` | configuration | sstim:Track | A track whose output is delivered as vibration through a device actuator. |
| `sstim:IndependenceDetermination` | evidence |  | A policy-based determination of reviewer independence: independent, not independent, or undetermined. An independent or not-independent… |
| `sstim:IntendedEffect` | common |  | A controlled information category identifying a target change in physiological, psychological, or cognitive state that a sensory stimulation… |
| `sstim:InterventionalNeuromodulation` | neuromodulation | sstim:Neuromodulation | Neuromodulation applied to an individual by an external agent, device, or agent-administered means. This is the sense of the non-sensory… |
| `sstim:MagnitudeProgression` | common |  | How a stated magnitude changes over a course of sessions: by how much at each step, how often, and up to what limit, as a cue tempo rises 5 to 10%… |
| `sstim:MartigliBinauralVoice` | patch-studio | sstim:Voice | **deprecated** → `bsc-v:MartigliBinauralVoice`. Binaural beat combined with Martigli breathing oscillation. Both carriers sweep in parallel, maintaining constant beat frequency while timbral… |
| `sstim:MartigliVoice` | patch-studio | sstim:Voice | **deprecated** → `bsc-v:MartigliVoice`. A single tone whose frequency oscillates sinusoidally with a breathing arc that decelerates linearly from mp0 to mp1 over md seconds. |
| `sstim:MeasuredSignalKind` | stimulus |  | A controlled information category for the kind of physiological signal a control law reads from the subject, such as the electroencephalogram or… |
| `sstim:MeasurementUnit` | stimulus |  | A controlled information category naming the unit a stated quantity is expressed in, such as the decibel, the lux, the milliampere or the day. It… |
| `sstim:ModalityApplicability` | evidence |  | A controlled statement of how sensory modality applies to an evidence source: mixed modalities, unknown/not reported, or not applicable. Distinct… |
| `sstim:NeuralAccessRoute` | neuromodulation |  | A controlled category for the biological route through which a stimulation process is intended to engage a neural target. Route values describe the… |
| `sstim:NeuralOscillationType` | common |  | A controlled information category for a named rhythmic fluctuation of neural activity, such as the alpha or theta rhythm. Members are identified by… |
| `sstim:NeuralPhenomenon` | neuromodulation |  | A controlled information category for a coherent functional neural phenomenon, such as excitability or firing, oscillatory dynamics, temporal… |
| `sstim:NeuralSystem` | neuromodulation |  | A controlled information category for a distributed organizational neural system — sensory, motor, autonomic, or a named sensory subsystem. This is… |
| `sstim:NeuralTargetSite` | neuromodulation |  | A controlled information category for a broad anatomical target of a stimulation process, such as brain, cortex, deep-brain structure, spinal cord,… |
| `sstim:Neuromodulation` | neuromodulation | sstim:Stimulation | In SSTIM, a deliberately applied stimulation process whose declared intervention objective is to alter activity or function at an identified neural… |
| `sstim:NeuromodulationIntervention` | neuromodulation | sstim:Neuromodulation, sstim:StimulationIntervention | A specific, designed execution of a neuromodulation process, with a declared neural access route, delivery approach, and intended neural target.… |
| `sstim:NeuromodulationProtocol` | neuromodulation | sstim:StimulationProtocol | A protocol whose planned objective is to alter activity or function at an identified neural target. It remains an information artifact: a protocol… |
| `sstim:NeuromodulationTechnique` | neuromodulation | sstim:StimulationTechnique | A stimulation technique whose defining intervention objective is to alter activity or function at an identified neural target, with anatomical site… |
| `sstim:Neuroplasticity` | neuromodulation |  | The disposition of a nervous system to undergo lasting structural or functional change in response to activity, experience, or stimulation. It is… |
| `sstim:Neurostimulation` | neuromodulation | sstim:InterventionalNeuromodulation | Interventional neuromodulation delivered by applied stimulation — energy applied to neural tissue (electrical, magnetic/electromagnetic,… |
| `sstim:NeurostimulationTechnique` | neuromodulation | sstim:NeuromodulationTechnique | A neuromodulation technique that delivers applied stimulation — energy applied to neural tissue — rather than a pharmacological agent or the… |
| `sstim:NonEntrainmentTechnique` | technique | sstim:SensoryStimulationTechnique | A Sensory Stimulation technique whose proposed mechanism does not rely on frequency-following responses. Includes stochastic resonance, autonomic… |
| `sstim:ObservationInstrument` | session |  | The identified, versioned questionnaire in a given language that produced a set of observations. Reports are not comparable across instrument… |
| `sstim:ObservationRole` | session |  | A controlled category of what a participant observation observes. |
| `sstim:OscillationPhaseTarget` | stimulus |  | A controlled information category naming the part of a tracked rhythm's cycle a control law aims its stimulation at, such as the up state of a sleep… |
| `sstim:ParticipantEngagementMode` | technique |  | A controlled information category for the degree and kind of active participation a stimulation or neuromodulation method requires of the individual… |
| `sstim:ParticipantObservation` | session |  | One qualified answer within a self-report: what was observed, what response state applies, the value if one was supplied, and the prompt and scale… |
| `sstim:ParticipantReference` | common |  | A controlled information category for a measure of the subject's own that a value is set relative to, such as their hearing threshold, their resting… |
| `sstim:PerceivedRelatedness` | session |  | A controlled category recording whether the participant perceived an experience as connected to the session. It records a perception and is never… |
| `sstim:PermutationFunction` | patch-studio |  | **deprecated** → `bsc-v:PermutationFunction`. A named reordering rule applied to a Symmetry voice note sequence at each cycle boundary (identity, rotate forward, rotate backward, reversal,… |
| `sstim:PopulationDescriptor` | evidence |  | An identified description of a study population or participant group referenced by an assessment scope or evidence basis. |
| `sstim:Preset` | configuration |  | A reusable, versioned parameter configuration that makes a particular engine, instrument or design produce an intended sensory stimulation. A preset… |
| `sstim:PresetGroup` | patch-studio |  | **deprecated** → `bsc-v:PresetGroup`. A classification of BSC presets by design character, evidence strength, and use context. Five groups: Heal, Support, Perform, Indulge, Transcend. |
| `sstim:PublicClaimLevel` | evidence |  | A named ceiling on what a sensory-stimulation product may assert about itself on a public-facing surface, ordered from descriptive fact to… |
| `sstim:PublicSafeReference` | evidence | sstim:BibliographicReference | A peer-reviewed publication cleared for citation on a public surface, such as a preset's user-facing description. The clearance procedure is the… |
| `sstim:QuantityKind` | common |  | A controlled information category naming what a stated magnitude measures, such as sound pressure level, illuminance, electric current or a ratio to… |
| `sstim:RenderableParameter` | stimulus |  | A controlled information category naming the parameter a signal is rendered onto — amplitude, frequency, luminance, size, spatial position,… |
| `sstim:RenderingMechanism` | stimulus |  | A controlled information category naming how a signal is made to reach a subject through one channel: amplitude modulation of a carrier, a binaural… |
| `sstim:RenderingPresence` | stimulus |  | A controlled information category recording whether a rendering puts the signal physically into the world or produces it perceptually. An isochronic… |
| `sstim:ReportedSeverity` | session |  | A controlled category recording how severe a participant said an experience was. |
| `sstim:ReproducibilityLevel` | session |  | A controlled category stating which reproduction claim a session record supports: identical rendered output, equivalent generated signal within… |
| `sstim:ResponseState` | session |  | A controlled category stating why a value is or is not present on an observation. |
| `sstim:ReviewDecisionValue` | evidence |  | The outcome of an evidence review: confirm, request revision, or reject. |
| `sstim:ReviewStatus` | evidence |  | The audit status of an evidence claim's tier assignment (provisional, reviewed, or needs update). |
| `sstim:ReviewerRelationship` | evidence |  | The relationship of a review's agent to the assessed work: self, same organization, external, or unknown. External relationship never implies… |
| `sstim:ScheduleSegment` | technique |  | One ordered part of a session or of a trial, such as a cue, a stimulation period, a rest or a baseline, with its duration and, where it presents… |
| `sstim:ScopeMarker` | evidence |  | A controlled marker stating that a scope axis is unknown, not reported, or not applicable. Mutually exclusive with concrete values on the same axis. |
| `sstim:SegmentRole` | technique |  | A controlled information category for the part a schedule segment plays: cue, stimulation, rest or baseline. |
| `sstim:SelfDirectedNeuromodulation` | neuromodulation | sstim:DeliberateSelfRegulation, sstim:Neuromodulation | Neuromodulation produced by the individual's own deliberate self-regulation via an applied stimulus, cue, or feedback delivery — for example… |
| `sstim:SelfReport` | session |  | A consent-governed, session-associated collection event gathering a participant's own account at an explicitly identified phase. Its content is a… |
| `sstim:SelfReportPhase` | session |  | A controlled category identifying when a self-report was collected relative to its associated session, such as before, immediately after, or at… |
| `sstim:SensoryModality` | common |  | A controlled information category identifying a channel of sensory perception through which stimulation is delivered or perceived. Values include… |
| `sstim:SensoryNeurostimulation` | neuromodulation | sstim:Neurostimulation, sstim:SensoryRouteNeuromodulation | The sensory kind of neurostimulation: canonical sensory stimulation delivered without the individual's active self-regulation, with a… |
| `sstim:SensoryNeurostimulationTechnique` | neuromodulation | sstim:NeurostimulationTechnique, sstim:SensoryRouteNeuromodulationTechnique | The technique-layer counterpart of sstim:SensoryNeurostimulation: a sensory-route neuromodulation technique delivered without the individual's… |
| `sstim:SensoryRouteNeuromodulation` | neuromodulation | sstim:Neuromodulation, sstim:SensoryStimulation | A stimulation process that is both sensory stimulation and neuromodulation, and that declares canonical sensory transduction and afferent processing… |
| `sstim:SensoryRouteNeuromodulationIntervention` | neuromodulation | sstim:NeuromodulationIntervention, sstim:SensoryStimulationIntervention | A planned or executed intervention that is both a sensory stimulation intervention and a neuromodulation intervention, declaring canonical sensory… |
| `sstim:SensoryRouteNeuromodulationProtocol` | neuromodulation | sstim:NeuromodulationProtocol, sstim:SensoryStimulationProtocol | A protocol that is both a sensory stimulation protocol and a neuromodulation protocol, declaring canonical sensory transduction and afferent… |
| `sstim:SensoryRouteNeuromodulationTechnique` | neuromodulation | sstim:NeuromodulationTechnique, sstim:SensoryStimulationTechnique | A technique that is both a sensory stimulation technique and a neuromodulation technique, declaring canonical sensory transduction and afferent… |
| `sstim:SensoryStimulation` | core | sstim:Stimulation | A stimulation process whose defining intervention route engages canonical sensory transduction and afferent processing with structured input… |
| `sstim:SensoryStimulationFramework` | technique |  | A broad information artifact defining a family of sensory stimulation principles, techniques, protocols, evidence rules, grouping logic, and design… |
| `sstim:SensoryStimulationImplementation` | technique |  | A concrete means of delivering sensory stimulation, represented in SSTIM by the implementation identity and metadata: software, hardware, a device,… |
| `sstim:SensoryStimulationIntervention` | session | sstim:SensoryStimulation, sstim:StimulationIntervention | A specific, designed execution of Sensory Stimulation with defined parameters, target modalities, intended effect, and delivery mechanism. An… |
| `sstim:SensoryStimulationProtocol` | technique | sstim:StimulationProtocol | A structured method specification for using one or more sensory stimulation techniques toward an intended use, including composition rules, timing,… |
| `sstim:SensoryStimulationTechnique` | technique | sstim:StimulationTechnique | An information-content category for a reusable, parameterizable method of sensory stimulation, characterized by stimulus form, delivery mechanism,… |
| `sstim:SensoryTransductionBypassingAccessRoute` | neuromodulation | sstim:NeuralAccessRoute | A neural access route that reaches its target without canonical sensory receptor transduction, whether by physical neural interaction, biochemical… |
| `sstim:SessionEvent` | session |  | One observed occurrence during the execution of a session, located by its offset on the timing context that delivered the stimulus. An event records… |
| `sstim:SessionEventType` | session |  | A controlled category of occurrence during a session execution. |
| `sstim:SessionInstance` | session | sstim:SensoryStimulationIntervention | The record of an actual execution of a session specification, including timing, completion status, platform, and optional self-report. Append-only:… |
| `sstim:SessionSpecification` | session |  | A complete, reproducible description of a specific intended execution of a preset, including user-defined overrides of preset defaults. The unit of… |
| `sstim:SignalRendering` | stimulus |  | How one signal is made to reach a subject through one channel: onto which renderable parameter, by which mechanism, and whether the result is… |
| `sstim:SignalShape` | stimulus |  | A controlled information category naming the form of a time-varying signal: the periodic shapes (sine, square, sawtooth, triangle), an envelope,… |
| `sstim:SleepStage` | common |  | A controlled information category for the stage of sleep, or wakefulness, a subject is in, as scored from the EEG and the other polysomnographic… |
| `sstim:SourceGovernanceRecord` | evidence |  | An immutable record governing a research output used as evidence: source version and digest, custodian, access classification, consent/ethics basis… |
| `sstim:Stimulation` | core |  | A deliberately parameterized process in which structured physical energy, mechanical input, a chemical agent, or another controlled input is applied… |
| `sstim:StimulationDeliveryApproach` | common |  | A coarse, non-exclusive operational category summarizing how an input is introduced or an interface is positioned — for example external,… |
| `sstim:StimulationIntervention` | session | sstim:Stimulation | A specific, designed execution of a stimulation process with defined parameters, delivery, and intended effect. The neutral planned-process layer… |
| `sstim:StimulationMechanism` | common |  | A controlled information category identifying a proposed neurobiological or psychophysiological pathway through which a stimulus may produce a… |
| `sstim:StimulationParameterKind` | session |  | A controlled, modality-neutral category naming which delivery quantity a mid-session change acted on, such as the level, the carrier, or the… |
| `sstim:StimulationProtocol` | technique |  | A structured method specification for using one or more stimulation techniques toward an intended use, including composition rules, timing,… |
| `sstim:StimulationSchedule` | technique |  | How a protocol, or one of its arms, distributes stimulation over time: how long a session lasts, how many sessions a day, how many sessions in all,… |
| `sstim:StimulationSignal` | stimulus |  | A time-varying function with a frequency extent, a shape, and no modality: what is to be delivered, said independently of any sense it might be… |
| `sstim:StimulationTechnique` | technique |  | A reusable information-content category for a parameterizable stimulation method. Classification records the method's declared design intent and… |
| `sstim:StimulusMagnitude` | common |  | One stated magnitude of what a stimulus channel delivers: a quantity with its unit, a value or a range, the stage of the delivery chain at which it… |
| `sstim:StimulusSpecification` | stimulus |  | An engine-independent description of a sensory stimulation, stating what reaches the subject in physical or perceptual units rather than the… |
| `sstim:StimulusTemporalStructure` | common |  | The temporal organization of an applied stimulus or agent. Values cover carrier periodicity (periodic, quasi-periodic, aperiodic), closed-loop… |
| `sstim:StudyArm` | technique |  | One condition of a protocol: what one group of subjects receives, or what each subject receives in turn. An arm may present the stimulation under… |
| `sstim:StudyArmRole` | technique |  | A controlled information category for the part an arm plays in a protocol: experimental, active comparator, sham, or no stimulation. |
| `sstim:StudyDesign` | evidence |  | The design of the underlying studies contributing to an evidence source (for example randomized controlled trial, observational, case report,… |
| `sstim:StudyModel` | evidence |  | The model or stage in which an evidence source's findings were produced (for example human participants, preclinical animal model, in vitro,… |
| `sstim:SymmetryVoice` | patch-studio | sstim:Voice | **deprecated** → `bsc-v:SymmetryVoice`. N notes log-distributed over I octaves, repeated with algebraic group permutation at each cycle boundary, at pulse rate N/d Hz. When I=0, reduces to… |
| `sstim:TimingAuthority` | session |  | A controlled category identifying which timing surface produced a session's event offsets, so a consumer can tell whether they came from audio… |
| `sstim:Track` | configuration |  | A single layer within an engine configuration, carrying the parameters that specify what that layer contributes to the arrangement. A track is… |
| `sstim:UnwantedExperienceCategory` | session |  | A controlled, non-diagnostic category describing an unwanted experience in the participant's own terms. |
| `sstim:UnwantedExperienceObservation` | session |  | One unwanted experience as described by the participant: a controlled category, the severity they reported, when it began, how long it persisted,… |
| `sstim:ValueBasis` | common |  | A controlled information category for how a stated value is known: specified as a design value, measured, reported by a source, or modelled. |
| `sstim:VisualTrack` | configuration | sstim:Track | A track whose output is visible. Rate-bearing visual tracks are subject to the runtime flash-rate safety limits recorded in the exposure module. |
| `sstim:Voice` | patch-studio | sstim:AudioTrack | **deprecated** → `bsc-v:Voice`. An audio layer within a BSC catalog preset, identified by its technique type (Binaural, Martigli, Martigli-Binaural, Symmetry) and carrying the… |
| `sstim:VoiceType` | patch-studio |  | **deprecated** → `bsc-v:VoiceType`. A named category of BSC audio voice (Binaural, Martigli, Martigli-Binaural, Symmetry) identifying the synthesis technique a voice realizes.… |

## Properties

| Term | Kind | Module | Domain → Range | Definition |
|---|---|---|---|---|
| `sstim-eco:addedOn` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:date | **deprecated** → `http://purl.org/dc/terms/created`. The date this ecosystem record was created. |
| `sstim-eco:archivalConsent` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:boolean | **deprecated** → `sstim-eco:ConsentDecisionActivity`. True only when the agent has given specific, informed consent that the record may enter a permanent, citable archive and cannot then be fully… |
| `sstim-eco:consentStatus` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:string | **deprecated** → `sstim-eco:ConsentDecisionActivity`. Listing-tier consent state: implicit-public, notified, consent-requested, consent-granted, consent-declined, removal-requested, or withdrawn. |
| `sstim-eco:contributionStatus` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:string | **deprecated** → `sstim-eco:hasEcosystemRelationship`. The agent's contribution state relative to SSTIM: none, potential, active, or past. |
| `sstim-eco:couldContributeTo` | object | ecosystem | sstim-eco:EcosystemAgent → — | **deprecated**, no replacement. An SSTIM area to which the agent could plausibly contribute. |
| `sstim-eco:curatedBy` | object | ecosystem | sstim-eco:EcosystemAgent → prov:Agent | **deprecated** → `http://www.w3.org/ns/prov#wasAttributedTo`. The agent (typically BSC Lab) responsible for creating and maintaining this ecosystem record. |
| `sstim-eco:engagementFor` | object | ecosystem | sstim-eco:EngagementActivity → sstim-eco:EcosystemRelationship | Identifies the one qualified ecosystem relationship governed by an engagement activity. |
| `sstim-eco:engagementOutcome` | object | ecosystem | sstim-eco:EngagementActivity → sstim-eco:EngagementOutcome | Assigns one controlled minimal outcome to an engagement activity. |
| `sstim-eco:engagementPurpose` | object | ecosystem | sstim-eco:EngagementActivity → sstim-eco:EcosystemPurpose | Identifies the purpose to which a notification, response, decision, amendment, or withdrawal applies. |
| `sstim-eco:expertiseArea` | object | ecosystem | sstim-eco:EcosystemAgent → core:Concept | **deprecated** → `sstim-eco:hasEcosystemRelationship`. Links an ecosystem agent to SSTIM controlled concepts (modalities, mechanisms, techniques) it works on. A sourced claim about scope, not an… |
| `sstim-eco:hasContributedTo` | object | ecosystem | sstim-eco:EcosystemAgent → — | **deprecated** → `sstim-eco:hasEcosystemRelationship`. An SSTIM area (technique, module, the community group) to which the agent has actually contributed. |
| `sstim-eco:hasEcosystemRelationship` | object | ecosystem | sstim-eco:EcosystemAgent → sstim-eco:EcosystemRelationship | Links an ecosystem agent to one named qualified relationship record. The inverse relationshipAgent identifies the same agent from the record. |
| `sstim-eco:hasEngagementActivity` | object | ecosystem | sstim-eco:EcosystemRelationship → sstim-eco:EngagementActivity | Links a qualified relationship to one engagement lifecycle activity. Public artifacts admit only positive activities ending in final approval; the… |
| `sstim-eco:hasRelationshipType` | object | ecosystem | sstim-eco:EcosystemRelationship → sstim-eco:RelationshipType | Assigns one controlled relationship type to one qualified ecosystem relationship record. |
| `sstim-eco:notificationChannel` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:string | **deprecated**, no replacement. How the notification was sent (e.g. email, public message, institutional contact). |
| `sstim-eco:notificationStatus` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:string | **deprecated** → `sstim-eco:NotificationActivity`. Whether the agent has been notified of inclusion: not-notified, notified, or failed. |
| `sstim-eco:notifiedOn` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:date | **deprecated** → `http://www.w3.org/ns/prov#endedAtTime`. The date the agent was notified of inclusion in SSTIM. |
| `sstim-eco:publicationStatus` | object | ecosystem | sstim-eco:EcosystemRelationship → sstim-eco:EngagementOutcome | The current lifecycle status of a qualified ecosystem relationship — one controlled outcome (e.g. notification sent, consent granted, publication… |
| `sstim-eco:recordSource` | data | ecosystem | sstim-eco:EcosystemAgent → — | **deprecated** → `http://purl.org/dc/terms/source`. Provenance of the facts in this record: a public URL (Wikipedia, ORCID, ROR, homepage) or a phrase such as 'personal communication'. Required for… |
| `sstim-eco:relatesTo` | object | ecosystem | sstim-eco:EcosystemAgent → — | **deprecated** → `sstim-eco:relationshipTarget`. Links an ecosystem agent to the specific SSTIM resource it relates to (a technique, the framework, a reference, the community group, the platform),… |
| `sstim-eco:relationshipAgent` | object | ecosystem | sstim-eco:EcosystemRelationship → sstim-eco:EcosystemAgent | Identifies the one ecosystem agent described by a qualified ecosystem relationship. |
| `sstim-eco:relationshipPurpose` | object | ecosystem | sstim-eco:EcosystemRelationship → sstim-eco:EcosystemPurpose | Identifies the one declared purpose for recording a qualified ecosystem relationship. |
| `sstim-eco:relationshipTarget` | object | ecosystem | sstim-eco:EcosystemRelationship → — | Identifies the one resource to which the agent is related in a qualified ecosystem relationship. |
| `sstim-eco:relationshipType` | object | ecosystem | sstim-eco:EcosystemAgent → sstim-eco:RelationshipType | **deprecated** → `sstim-eco:hasRelationshipType`. Relates an ecosystem agent to one or more controlled relationship types describing how it engages with the field or with SSTIM. |
| `sstim-eco:respondedOn` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:date | **deprecated** → `http://www.w3.org/ns/prov#endedAtTime`. The date the agent responded to notification. |
| `sstim-eco:responseNote` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:string | **deprecated**, no replacement. The substance of the agent's response, recorded verbatim or summarized. |
| `sstim-eco:responseStatus` | data | ecosystem | sstim-eco:EcosystemAgent → XMLSchema:string | **deprecated** → `sstim-eco:ResponseActivity`. The agent's response: no-response, acknowledged, consented, objected, requested-removal, or requested-changes. |
| `sstim-eco:reviewedOn` | data | ecosystem | sstim-eco:EcosystemRelationship → XMLSchema:date | The date on which the qualified relationship, its public sources, and its publication status were last reviewed. |
| `sstim-eco:validFrom` | data | ecosystem | sstim-eco:EcosystemRelationship → XMLSchema:date | The date from which a qualified ecosystem relationship is known to apply, when available. |
| `sstim-eco:validUntil` | data | ecosystem | sstim-eco:EcosystemRelationship → XMLSchema:date | The date through which a qualified ecosystem relationship is known to apply, when it has ended. |
| `sstim-ex:affordsDeliveryMedium` | object | exposure | sstim-ex:DeviceCapability → sstim-ex:PhysicalDeliveryMedium | Links a device capability to the physical delivery medium it produces or affords, making the capability-to-medium pairing explicit rather than… |
| `sstim-ex:appliesBoundary` | object | exposure | — → sstim-ex:ComfortBoundary | sstim-ex:ExposureLimit | The named comfort boundary or exposure limit a boundary-applicability statement applies. Every such statement uses it at least once; the incoming… |
| `sstim-ex:appliesToPlacement` | object | exposure | sstim-ex:ExposureLimit → sstim-ex:BodyPlacement | Links an exposure limit to the body or near-body placement it applies to, since limits differ by site (for example eyes are more vulnerable than… |
| `sstim-ex:channelRole` | object | exposure | sstim-ex:StimulusChannel → sstim-ex:StimulusChannelRole | Links a stimulus channel to the role it plays in the exposure. Deliberate co-stimulation is not concomitant: two or more causal channels may each be… |
| `sstim-ex:characteristicDeliveryMedium` | object | exposure | sstim:StimulationTechnique → sstim-ex:PhysicalDeliveryMedium | Links a stimulation technique to a physical energy, material, or chemical agent characteristic of the method. It does not describe an executed dose… |
| `sstim-ex:concernsEffectDimension` | object | exposure | — → sstim-ex:EffectDimension | Links a hypothesis, research question, design objective, or planned-outcome specification to the comfort, risk, perception, or physiological… |
| `sstim-ex:conformsToStandard` | object | exposure | sstim-ex:ExposureLimit → Standard | Links an exposure limit to the external standard, guideline, or recommendation it is derived from. |
| `sstim-ex:deliveryMedium` | object | exposure | sstim-ex:StimulusChannel → sstim-ex:PhysicalDeliveryMedium | Links a stimulus channel to the physical medium, energy, material, or interface used for delivery. |
| `sstim-ex:displayRefreshRateHz` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | The refresh rate of the display a visual channel is presented on, in hertz. It bounds which flicker rates the display can render exactly: at 60 Hz a… |
| `sstim-ex:hasBeatFrequencyHz` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Monaural or binaural beat frequency (the difference frequency) of an audio stimulus channel, in hertz. |
| `sstim-ex:hasBodyPlacement` | object | exposure | sstim-ex:ExposureProfile | sstim-ex:StimulusChannel | sstim-ex:DeviceCapability → sstim-ex:BodyPlacement | Links an exposure profile, stimulus channel, or capability to a body or near-body placement. |
| `sstim-ex:hasBoundaryApplicability` | object | exposure | — → sstim-ex:BoundaryApplicabilityStatement | Links an exposure profile or stimulus channel to a qualified boundary-applicability statement. Direct hasComfortBoundary / hasExposureLimit links… |
| `sstim-ex:hasCarrierFrequencyHz` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | The frequency of a carrier this channel presents: a frequency whose job is to bear a signal the sense cannot receive directly. The 200 and 210 Hz… |
| `sstim-ex:hasComfortBoundary` | object | exposure | sstim-ex:ExposureProfile | sstim-ex:StimulusChannel → sstim-ex:ComfortBoundary | Links an exposure profile or stimulus channel to a comfort, discomfort, fatigue, awareness, or risk boundary. |
| `sstim-ex:hasDesignObjective` | object | exposure | — → sstim-ex:ExposureDesignObjective | Links an exposure profile or protocol to a desired delivery capability or experience objective. |
| `sstim-ex:hasDutyCycle` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | On-fraction of each blink or pulse cycle for a stimulus channel, between 0 and 1. |
| `sstim-ex:hasEffectClaim` | object | exposure | — → sstim-ex:ExposureEffectClaim | **deprecated** → `sstim-ex:hasBoundaryApplicability`, `sstim-ex:hasDesignObjective`, `sstim-ex:hasHypothesis`, `sstim-ex:hasKnowledgeStatusAssertion`, `sstim-ex:hasPlannedOutcome`, `sstim-ex:hasProtocolRequirement`, `sstim-ex:hasResearchQuestion`. Deprecated: the single link mixed hypotheses, questions, boundary applicability, requirements, design objectives, and planned outcomes. Use the… |
| `sstim-ex:hasExperimentContext` | object | exposure | sstim:StimulationProtocol | sstim-ex:ExposureProfile → sstim-ex:ExperimentContext | Links an exploratory protocol or exposure profile to the context in which it is proposed or used. |
| `sstim-ex:hasExposureLimit` | object | exposure | sstim-ex:ComfortBoundary | sstim-ex:DeviceCapability → sstim-ex:ExposureLimit | Links a comfort boundary or device capability to a quantified exposure limit against which a delivery is checked. |
| `sstim-ex:hasExposureProfile` | object | exposure | sstim:StimulationProtocol | sstim:StimulationTechnique | sstim:Stimulation | sstim:Preset → sstim-ex:ExposureProfile | Links a protocol, technique, represented stimulation process or intervention, preset, or experiment instance to a structured exposure profile. |
| `sstim-ex:hasFlickerRateHz` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Blink, pulse, or flicker rate of a stimulus channel, in hertz. Visual flicker rate is subject to photosensitivity exposure limits. |
| `sstim-ex:hasFrequencyHz` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | A frequency this stimulus channel presents, in hertz, without saying what role it plays. The generic parent of the frequency family; assert a… |
| `sstim-ex:hasGainLevel` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Relative output amplitude of a stimulus channel, between 0 and 1. This is a relative level, not a calibrated physical intensity. |
| `sstim-ex:hasHypothesis` | object | exposure | — → sstim-ex:ExposureHypothesis | Links an exposure profile or protocol to a stated hypothesis. Optional: a delivery-only profile states none, and generators must never fabricate one. |
| `sstim-ex:hasInitialPhase` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | The phase of a channel's modulation at the moment the channel starts, as a fraction of a cycle from 0 up to but excluding 1. Distinct from… |
| `sstim-ex:hasKnowledgeStatus` | object | exposure | — → sstim-ex:KnowledgeStatus | Links a protocol, exposure profile, channel, device capability, statement role, or knowledge-status assertion to a controlled knowledge or… |
| `sstim-ex:hasKnowledgeStatusAssertion` | object | exposure | — → sstim-ex:KnowledgeStatusAssertion | Links a preset, technique, protocol, exposure profile, or stimulus channel to a scoped, dated knowledge-status assertion about it. Each assertion… |
| `sstim-ex:hasModulationFrequencyHz` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | The rate at which something about this channel varies, as distinct from a carrier that bears it. The general case of a flicker rate and of a beat… |
| `sstim-ex:hasOnsetIntervalDistribution` | object | exposure | sstim-ex:StimulusChannel → sstim-ex:OnsetIntervalDistribution | The distribution the intervals between successive pulse onsets of a randomly timed channel are drawn from. |
| `sstim-ex:hasPerceptualGain` | object | exposure | sstim-ex:ExposureProfile | sstim:StimulationProtocol → sstim-ex:PerceptualGain | Links an exposure profile or protocol to a perceived gain created by the setup. |
| `sstim-ex:hasPerceptualLoss` | object | exposure | sstim-ex:ExposureProfile | sstim:StimulationProtocol → sstim-ex:PerceptualLoss | Links an exposure profile or protocol to a perceived loss, cost, or limitation created by the setup. |
| `sstim-ex:hasPhaseOffset` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Phase offset of a stimulus channel's modulation relative to other channels, as a fraction of a cycle between 0 and 1. |
| `sstim-ex:hasPlannedOutcome` | object | exposure | — → sstim-ex:PlannedOutcomeSpecification | Links an exposure profile or protocol to a planned outcome-collection specification. |
| `sstim-ex:hasProtocolRequirement` | object | exposure | — → sstim-ex:ProtocolRequirement | Links an exposure profile, stimulus channel, or protocol to a requirement that constrains it. |
| `sstim-ex:hasResearchQuestion` | object | exposure | — → sstim-ex:ResearchQuestion | Links an exposure profile or protocol to an open research question. |
| `sstim-ex:hasStimulusPattern` | object | exposure | sstim-ex:StimulusChannel → sstim-ex:StimulusPattern | Links a stimulus channel to a temporal, spatial, color, noise, or texture pattern. |
| `sstim-ex:hasToneFrequencyHz` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | The frequency of a tone or periodic stimulus that is itself what reaches the subject, carrying nothing — a 440 Hz reference tone, or a 10 Hz… |
| `sstim-ex:knowledgeAsOfDate` | data | exposure | — → XMLSchema:date | The date as of which a knowledge-status assertion holds for its named corpus. |
| `sstim-ex:knowledgeScope` | object | exposure | — → — | The identified corpus, repository, or implementation a knowledge-status assertion is scoped to. A delivery status (not currently deliverable, not… |
| `sstim-ex:knowledgeScopeNote` | data | exposure | — → 22-rdf-syntax-ns:langString | A language-tagged description of the corpus or scope of a knowledge-status assertion, used when no scope IRI exists. |
| `sstim-ex:limitAveragingTime` | data | exposure | sstim-ex:ExposureLimit → — | **deprecated** → `sstim-ex:limitAveragingTimeSeconds`. Averaging or reference time over which an exposure limit is defined, as an xsd:duration. Deprecated: xsd:duration is outside the OWL 2 datatype map,… |
| `sstim-ex:limitAveragingTimeSeconds` | data | exposure | sstim-ex:ExposureLimit → XMLSchema:decimal | Averaging or reference time over which an exposure limit is defined, in seconds — an 8-hour dose is 28800. Seconds rather than a duration literal… |
| `sstim-ex:limitMaxFrequencyHz` | data | exposure | sstim-ex:ExposureLimit → XMLSchema:decimal | Maximum frequency permitted by a cited exposure or accessibility rule, in hertz; compliance with the value is not an individual safety guarantee. |
| `sstim-ex:limitQuantity` | data | exposure | sstim-ex:ExposureLimit → XMLSchema:string | Physical quantity an exposure limit constrains (for example "flash frequency", "sound pressure level", or "effective irradiance"). |
| `sstim-ex:limitUnit` | data | exposure | sstim-ex:ExposureLimit → XMLSchema:string | Unit of an exposure limit value (for example "dBA" or "J/m2"). A QUDT unit IRI may be linked separately where precision is required. |
| `sstim-ex:limitValue` | data | exposure | sstim-ex:ExposureLimit → XMLSchema:decimal | Numeric value of an exposure limit, interpreted together with limitUnit and limitQuantity. |
| `sstim-ex:maxOnsetIntervalSeconds` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | The longest interval between successive pulse onsets a randomly timed channel allows, in seconds. |
| `sstim-ex:meanOnsetIntervalSeconds` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | The mean interval between successive pulse onsets of a randomly timed channel, in seconds. Random pulses averaging 40 per second have a mean… |
| `sstim-ex:minOnsetIntervalSeconds` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | The shortest interval between successive pulse onsets a randomly timed channel allows, in seconds. |
| `sstim-ex:perceivedModality` | object | exposure | sstim-ex:StimulusChannel → sstim-ex:PerceivedModality | Links a stimulus channel to the sensory, perceptual, behavioral, interoceptive, or social-perceptual modality it engages. |
| `sstim-ex:pitchShiftCents` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Resulting pitch shift in cents relative to the standard reference (e.g. about -31.77 cents for A4=432 versus A4=440). |
| `sstim-ex:referencePitchHz` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Frequency in hertz assigned to the reference note (e.g. 432 or 440 for A4). This is a carrier/absolute-pitch attribute, not a modulation or beat… |
| `sstim-ex:referencePitchNote` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:string | Named reference note whose pitch a tuning sets, commonly "A4". |
| `sstim-ex:requiresDeviceCapability` | object | exposure | sstim-ex:ExposureProfile | sstim-ex:StimulusChannel | sstim:StimulationProtocol → sstim-ex:DeviceCapability | Links an exposure profile, stimulus channel, or protocol to a hardware or environmental capability required for delivery. |
| `sstim-ex:retunedFromReferenceHz` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Standard reference frequency the tuning departs from, typically 440 Hz for A4. |
| `sstim-ex:sourceHeightMetres` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Height of the emitting surface of a visual source, in metres. |
| `sstim-ex:sourceWidthMetres` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Width of the emitting surface of a visual source, such as a light panel or the stimulus on a screen, in metres. |
| `sstim-ex:usesStimulusChannel` | object | exposure | sstim-ex:ExposureProfile → sstim-ex:StimulusChannel | Links an exposure profile to a channel through which part of the exposure is delivered or modeled. |
| `sstim-ex:viewingDistanceMetres` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Distance from the subject's eyes to the visual source, in metres. |
| `sstim-ex:visualAngleDegrees` | data | exposure | sstim-ex:StimulusChannel → XMLSchema:decimal | Angle the visual stimulus subtends at the subject's eye, in degrees. Stated when a source gives it; deriving it from size and distance is a… |
| `sstim:accessClassification` | data | evidence | — → XMLSchema:string | The access classification of a governed research output (for example private, shared-research, de-identified, public). |
| `sstim:actualDurationSeconds` | data | session | sstim:SessionInstance → XMLSchema:integer | Observed playback duration of a recorded session instance in whole seconds. |
| `sstim:affectedPopulation` | data | common | sstim:CautionTag → XMLSchema:string | Conservative plain-language description of the users or contexts to which a caution is especially relevant; not a diagnostic classification. |
| `sstim:armAllocation` | object | technique | sstim:StimulationProtocol → sstim:ArmAllocation | How the protocol's subjects meet its arms: each receives every arm in turn, or each receives one. |
| `sstim:armRole` | object | technique | sstim:StudyArm → sstim:StudyArmRole | The part the arm plays in its protocol. |
| `sstim:armStimulus` | object | technique | sstim:StudyArm → sstim:StimulusSpecification | A stimulus the arm presents. An arm with no stimulation has none, and a SHACL constraint rejects one that does. |
| `sstim:assessesProposition` | object | evidence | — → sstim:AssessmentProposition | Links an evidence assessment to the single atomic bounded proposition it evaluates. |
| `sstim:baseFrequency` | data | patch-studio | sstim:AudioTrack → XMLSchema:decimal | Base, carrier, or center frequency of an audio track, in Hz. |
| `sstim:basisComparator` | object | evidence | — → sstim:ComparatorDescriptor | A comparator the basis source used, as source-level metadata. |
| `sstim:basisComparatorNote` | data | evidence | — → 22-rdf-syntax-ns:langString | Supplementary human-readable note on a basis source's comparator. Never a substitute for the identified comparator descriptor. |
| `sstim:basisIntervention` | object | evidence | — → sstim:StimulationTechnique | sstim:StimulationProtocol | sstim:StimulationIntervention | sstim-ex:ExposureProfile | The studied technique, protocol, intervention, or exposure profile this basis source is about (for example paced breathing rather than an auditory… |
| `sstim:basisModalityApplicability` | object | evidence | — → sstim:ModalityApplicability | How sensory modality applies to this basis source: mixed, unknown/not reported, or not applicable. |
| `sstim:basisObservedEffectDirection` | object | evidence | — → sstim:EffectDirection | The direction of an outcome the basis source reports, as source-level metadata. |
| `sstim:basisObservedOutcome` | object | evidence | — → sstim:EvidenceOutcomeConcept | An outcome concept the basis source reports on, as source-level metadata distinct from the assessment proposition. |
| `sstim:basisOutcomeNote` | data | evidence | — → 22-rdf-syntax-ns:langString | Supplementary human-readable note on a basis source's reported outcome. Never a substitute for the identified outcome concept. |
| `sstim:basisPopulationNote` | data | evidence | — → 22-rdf-syntax-ns:langString | Supplementary human-readable note on a basis source's population. Never a substitute for the identified population descriptor. |
| `sstim:basisSensoryModality` | object | evidence | — → sstim:SensoryModality | A canonical sensory modality the basis source explicitly supports. Zero modalities requires an explicit modality-applicability value. |
| `sstim:basisSource` | object | evidence | — → sstim:BibliographicReference | sstim:GovernedResearchOutput | sstim:EvidenceSearchRecord | The single source of a qualified evidence basis: a bibliographic reference, a governed research output, or an evidence search record. |
| `sstim:basisStudyDesign` | object | evidence | — → sstim:StudyDesign | The design of the underlying studies contributing to this basis source. |
| `sstim:basisStudyModel` | object | evidence | — → sstim:StudyModel | The model or stage of this basis source's findings (human, preclinical animal, in vitro, computational). |
| `sstim:basisStudyPopulation` | object | evidence | — → sstim:PopulationDescriptor | The identified population studied by this basis source. |
| `sstim:basisSynthesisType` | object | evidence | — → sstim:EvidenceSynthesisType | The synthesis level of this basis source (primary study, narrative review, systematic review, meta-analysis, literature review, tutorial). |
| `sstim:beatHz` | data | patch-studio | sstim:AudioTrack → XMLSchema:decimal | Driven or perceived beat frequency in Hz. |
| `sstim:beatsPerBar` | data | patch-studio | sstim:SessionSpecification | sstim:Preset → XMLSchema:integer | Number of beats in one authoring tempo bar. |
| `sstim:blocksPerSession` | data | technique | sstim:StimulationSchedule → XMLSchema:integer | How many blocks of trials one session contains. |
| `sstim:breathGuideTrack` | object | configuration | sstim:Preset → sstim:Track | The track whose oscillation paces the participant's breathing, when the configuration guides breathing at all. At most one, and it must be one of… |
| `sstim:breathingAmplitude` | data | patch-studio | sstim:AudioTrack | sstim:ControlTrack → XMLSchema:decimal | Depth or excursion of a breathing-shaped oscillation, in the unit of the parameter it modulates: hertz for a frequency sweep. |
| `sstim:breathingPeriodFinal` | data | session | sstim:SessionSpecification | sstim:AudioTrack | sstim:ControlTrack → XMLSchema:decimal | Final period of a breathing-shaped oscillation after its transition, in seconds. On a track it is the configured value; on a session specification… |
| `sstim:breathingPeriodInitial` | data | session | sstim:SessionSpecification | sstim:AudioTrack | sstim:ControlTrack → XMLSchema:decimal | Initial period of a breathing-shaped oscillation, in seconds. On a track it is the configured value; on a session specification it overrides the… |
| `sstim:breathingPhaseRatio` | data | patch-studio | sstim:AudioTrack | sstim:ControlTrack → XMLSchema:decimal | Fraction of a breathing cycle assigned to the inhale phase. |
| `sstim:breathingTransitionDuration` | data | session | sstim:SessionSpecification | sstim:AudioTrack | sstim:ControlTrack → XMLSchema:decimal | Duration in seconds over which a breathing-shaped oscillation moves from its initial to its final period. On a track it is the configured value; on… |
| `sstim:carrierFreqLeft` | data | patch-studio | sstim:AudioTrack → XMLSchema:decimal | Left-ear carrier frequency for binaural presentation, in Hz. |
| `sstim:carrierFreqRight` | data | patch-studio | sstim:AudioTrack → XMLSchema:decimal | Right-ear carrier frequency for binaural presentation, in Hz. |
| `sstim:cautionSeverityRank` | data | common | sstim:CautionSeverity → XMLSchema:integer | Ordinal rank used to sort caution severities from informational (1) through high-priority stop or avoid guidance (4). |
| `sstim:channelDurationSeconds` | data | stimulus | sstim-ex:StimulusChannel → XMLSchema:decimal | Duration for which a channel presents its stimulus, in seconds. |
| `sstim:channelFrequencyHz` | data | common | sstim-ex:StimulusChannel → XMLSchema:decimal | Rate at which a channel presents its stimulus, in hertz, as delivered rather than as configured. |
| `sstim:citesReference` | object | evidence | sstim:EvidenceClaim → sstim:BibliographicReference | Links an evidence assessment to a bibliographic reference. For every bibliographic basis source the assessment carries a matching citesReference… |
| `sstim:claimLevelRank` | data | evidence | sstim:PublicClaimLevel → XMLSchema:integer | Ordinal rank 0–5 of a public claim level. C0 Descriptive=0, C1 Experiential=1, C2 Wellness=2, C3 Structure/Function=3, C4 Medical/Condition=4, C5… |
| `sstim:clockOriginSeconds` | data | session | sstim:SessionInstance → XMLSchema:decimal | The timing context's own reading at the moment the session instance opened. Together with each event offset it reconstructs the exact timing-context… |
| `sstim:comparator` | data | evidence | — → XMLSchema:string | **deprecated** → `sstim:basisComparator`, `sstim:basisComparatorNote`. Deprecated: use the identified sstim:basisComparator descriptor plus sstim:basisComparatorNote on the qualified basis. Appears only in the generated… |
| `sstim:completionStatus` | data | session | sstim:SessionInstance → XMLSchema:string | Values: 'completed' \| 'interrupted' (>30% played) \| 'abandoned' (<30% played). |
| `sstim:composedOf` | object | patch-studio | sstim:Preset → sstim:Voice | **deprecated** → `sstim:composedOfTrack`. Links a preset to its 1–6 voice specifications. |
| `sstim:composedOfTrack` | object | configuration | sstim:Preset → sstim:Track | Links an engine configuration to the layers it is composed of, whatever schema the configuration follows. |
| `sstim:configurationDigest` | data | session | sstim:SessionSpecification → XMLSchema:string | Lowercase hexadecimal digest of the exact configuration this specification executed. Naming a configuration establishes which one was intended; the… |
| `sstim:conflictDisclosure` | object | evidence | — → sstim:ConflictDisclosure | A conflict-of-interest disclosure record attached to an independence determination, including the explicit no-conflict-declared record. |
| `sstim:consentBasisNote` | data | evidence | — → 22-rdf-syntax-ns:langString | The applicable consent or ethics basis for a governed research output, or an explicit not-applicable determination. |
| `sstim:controlInputSignal` | object | stimulus | sstim:ControlLaw → sstim:MeasuredSignalKind | The kind of signal measured in the subject that the control law reads. A law may read more than one, such as EEG for the rhythm and movement to… |
| `sstim:controlsChannel` | object | stimulus | sstim:ControlLaw → sstim-ex:StimulusChannel | A stimulus channel whose delivery the control law decides. |
| `sstim:courseDurationUnit` | object | technique | sstim:StimulationSchedule → sstim:MeasurementUnit | The calendar unit of the course duration: day, week or month. |
| `sstim:courseDurationValue` | data | technique | sstim:StimulationSchedule → XMLSchema:decimal | How long the whole course of sessions runs, in the calendar unit stated by sstim:courseDurationUnit. A value and a unit rather than a count of… |
| `sstim:custodian` | object | evidence | — → prov:Agent | The agent that owns or is custodian of a governed research output. |
| `sstim:cycleDuration` | data | patch-studio | sstim:AudioTrack | sstim:ControlTrack → XMLSchema:decimal | Duration of one repeated control or sequence cycle, in seconds. |
| `sstim:definedByFramework` | object | technique | OBI_0000272 → sstim:SensoryStimulationFramework | Links a protocol to the broader framework that defines or constrains it. The domain is the general OBI protocol class, not a stimulation protocol: a… |
| `sstim:definesTechnique` | object | technique | sstim:SensoryStimulationFramework → sstim:SensoryStimulationTechnique | Links a sensory stimulation framework to a technique that it defines or governs. |
| `sstim:deliveredDurationSeconds` | data | session | sstim:SessionInstance → XMLSchema:decimal | Time during which the session was actually delivering stimulus, excluding paused intervals. Distinct from the elapsed duration: a session paused for… |
| `sstim:deliveryRestrictedToSleepStage` | object | common | sstim:ControlLaw → sstim:SleepStage | A sleep stage the subject must be in for the control law to deliver; it halts outside the stages it names, as stimulation timed to slow oscillations… |
| `sstim:deliveryStage` | object | common | sstim:StimulusMagnitude → sstim:DeliveryStage | Where in the delivery chain the stated magnitude holds. Required, and the unstated stage is a value of it, so a record says either where a value… |
| `sstim:derivedFrom` | object | configuration | sstim:Preset → sstim:Preset | Links a preset to its immediate predecessor preset version. The relation is directional, asymmetric, and not transitive; use repeated links to… |
| `sstim:describesStimulation` | object | stimulus | sstim:StimulusSpecification → sstim:Stimulation | Links a specification, which is an information artifact, to the stimulation process it describes. |
| `sstim:detectionThresholdUnit` | object | stimulus | sstim:ControlLaw → sstim:MeasurementUnit | The unit of the control law's detection threshold. A threshold value without its unit cannot be read, so a SHACL constraint requires the two together. |
| `sstim:detectionThresholdValue` | data | stimulus | sstim:ControlLaw → XMLSchema:decimal | The value the measured signal must cross for the control law to register an event, in the unit stated by sstim:detectionThresholdUnit. Signed, so a… |
| `sstim:digestAlgorithm` | data | session | sstim:SessionSpecification → XMLSchema:string | Identifier of the algorithm and canonicalisation that produced the configuration digest, without which the digest cannot be recomputed. |
| `sstim:disablesTrack` | object | session | sstim:SessionSpecification → sstim:Track | A layer of the configuration that this session turns off — a soundscape left out, an ambience muted. Listing what was disabled keeps the… |
| `sstim:displayPriority` | data | common | sstim:CautionTag → XMLSchema:integer | Positive integer used to order caution messages within the same severity; lower numbers display first. |
| `sstim:durationSeconds` | data | configuration | sstim:SessionSpecification | sstim:Preset → XMLSchema:integer | Intended total duration in whole seconds, either of a session specification or as the default carried by a preset. |
| `sstim:evaluatesSubject` | object | evidence | — → sstim:Preset | sstim:StimulationTechnique | Links an evidence assessment to the preset or technique it evaluates. Neutral: the assessment's direction lives exclusively in hasClaimDirection.… |
| `sstim:evidenceDate` | data | evidence | — → XMLSchema:date | **deprecated** → `http://purl.org/dc/terms/issued`, `http://www.w3.org/ns/prov#endedAtTime`. Deprecated: source publication dates stay as dct:issued on the bibliographic reference; assessment and review dates come from their generating… |
| `sstim:evidenceNotes` | annotation | evidence | — → — | Internal human-readable note on evidence basis and caveats. Not for user-facing display. |
| `sstim:evidenceOutcome` | data | evidence | — → XMLSchema:string | **deprecated** → `sstim:basisObservedOutcome`, `sstim:basisOutcomeNote`. Deprecated: use the identified sstim:basisObservedOutcome concept plus sstim:basisOutcomeNote on the qualified basis. Appears only in the generated… |
| `sstim:experienceDurationSeconds` | data | session | sstim:UnwantedExperienceObservation → XMLSchema:decimal | How long the experience lasted, where the participant gave a duration. |
| `sstim:extendedHzMax` | data | common | sstim:NeuralOscillationType → XMLSchema:decimal | Highest frequency at which this rhythm is reported to occur, which may exceed its conventional ambit. |
| `sstim:extendedHzMin` | data | common | sstim:NeuralOscillationType → XMLSchema:decimal | Lowest frequency at which this rhythm is reported to occur, which may fall below its conventional ambit. A rhythm modulates and its edges are… |
| `sstim:flashRateHz` | data | common | sstim-ex:StimulusChannel → XMLSchema:decimal | Rate of luminance alternation presented to the subject, in hertz. Safety-bearing: rates in the photosensitive range are constrained at runtime… |
| `sstim:focusRating` | data | session | sstim:SelfReport → XMLSchema:integer | Attentional-focus rating at the report's declared collection phase, from 1 (scattered) to 5 (highly focused). |
| `sstim:followsProtocol` | object | configuration | sstim:Preset → sstim:SensoryStimulationProtocol | Links a preset to the sensory stimulation protocol whose rules or constraints it follows. |
| `sstim:forImplementation` | object | configuration | sstim:Preset → sstim:SensoryStimulationImplementation | Links a preset to the implementation whose parameter model it configures. |
| `sstim:goalAchieved` | data | session | sstim:SelfReport → XMLSchema:boolean | Self-reported yes/no assessment of whether the participant's stated session goal was met; it is not an objective efficacy measure. |
| `sstim:governedSourceDigest` | data | evidence | — → XMLSchema:string | A content digest of the governed research output version. |
| `sstim:governedSourceVersion` | data | evidence | — → XMLSchema:string | The exact version of the governed research output this governance record covers. |
| `sstim:hapticPattern` | data | patch-studio | sstim:SessionSpecification | sstim:HapticTrack → XMLSchema:integer | **deprecated**, no replacement. Pattern index or selector for haptic delivery. |
| `sstim:hasAssessmentScope` | object | evidence | — → sstim:AssessmentScope | The single explicit scope of an assessment proposition. |
| `sstim:hasBreathGuide` | data | patch-studio | sstim:Preset → XMLSchema:boolean | **deprecated** → `sstim:breathGuideTrack`. True iff the preset contains exactly one voice with isOn=true. Governs visual breathing animation and haptic pulse delivery. |
| `sstim:hasCautionSeverity` | object | common | sstim:CautionTag → sstim:CautionSeverity | Assigns exactly one interface-priority severity category to a caution tag. |
| `sstim:hasCautionTag` | object | configuration | sstim:Preset → sstim:CautionTag | Links a preset to a safety or usage advisory flag. A preset may carry zero or more caution tags. |
| `sstim:hasChangedParameter` | object | session | sstim:SessionEvent → sstim:StimulationParameterKind | Identifies which delivery quantity an event changed, for the events that change one: a parameter the participant or protocol altered mid-session,… |
| `sstim:hasClaimDirection` | object | evidence | sstim:EvidenceClaim → sstim:ClaimDirection | Whether the cited evidence supports, is mixed on, is inconclusive about, or refutes the asserted relation. |
| `sstim:hasControlLaw` | object | stimulus | sstim:StimulusSpecification → sstim:ControlLaw | Links an adaptive stimulus specification to the rule that decides what it delivers. Only an adaptive specification has one, and a SHACL constraint… |
| `sstim:hasCorticalTopography` | data | common | sstim:NeuralOscillationType → XMLSchema:string | Scalp or cortical region over which this rhythm is characteristically recorded. Topography is part of how a rhythm is identified alongside… |
| `sstim:hasDeliveryModality` | object | session | sstim:SensoryStimulationIntervention → sstim:SensoryModality | Links an executed sensory stimulation intervention to one or more broad controlled modality categories engaged by its delivery. Use the exposure… |
| `sstim:hasEffectDirection` | object | evidence | — → sstim:EffectDirection | **deprecated** → `sstim:basisObservedEffectDirection`. Deprecated: observed effect direction is source-level metadata; use sstim:basisObservedEffectDirection on the qualified evidence basis. Appears only… |
| `sstim:hasEventType` | object | session | sstim:SessionEvent → sstim:SessionEventType | Identifies the single controlled category of an observed session event. |
| `sstim:hasEvidenceBasis` | object | evidence | — → sstim:EvidenceBasis | Links an evidence assessment to a qualified basis. Every assessment has at least one. |
| `sstim:hasEvidenceTier` | object | evidence | sstim:EvidenceClaim → sstim:EvidenceTierValue | Links an evidence claim to its strength classification tier, accounting for study quality and modality matching. |
| `sstim:hasExperienceCategory` | object | session | sstim:UnwantedExperienceObservation → sstim:UnwantedExperienceCategory | Identifies the single controlled category describing this experience. |
| `sstim:hasIndependenceDetermination` | object | evidence | — → sstim:IndependenceDetermination | The policy-based independence determination of a review decision. External relationship never implies independence. |
| `sstim:hasInstrument` | object | session | sstim:SelfReport → sstim:ObservationInstrument | Identifies the single versioned instrument that produced this report's observations. |
| `sstim:hasIntendedEffect` | object | configuration | sstim:Preset → sstim:IntendedEffect | Links a preset to one or more controlled design-intent categories. The relation describes purpose and does not assert that the effect occurred. |
| `sstim:hasMagnitude` | object | common | sstim-ex:StimulusChannel → sstim:StimulusMagnitude | Links a stimulus channel to a stated magnitude of what it delivers. A channel may have several, one per quantity and stage. |
| `sstim:hasModalityTag` | object | evidence | — → sstim:EvidenceModalityTag | **deprecated** → `sstim:basisIntervention`, `sstim:basisModalityApplicability`, `sstim:basisSensoryModality`, `sstim:basisStudyModel`, `sstim:basisSynthesisType`. Deprecated: the tag mixed sensory modality with study model and synthesis type. Authoritative data uses the orthogonal basis axes… |
| `sstim:hasObservation` | object | session | sstim:SelfReport → sstim:ParticipantObservation | Links a self-report to the qualified observations collected in it. |
| `sstim:hasObservationRole` | object | session | sstim:ParticipantObservation → sstim:ObservationRole | Identifies the single thing this observation observes. |
| `sstim:hasOnsetPhase` | object | session | sstim:UnwantedExperienceObservation → sstim:ExperienceOnsetPhase | Locates when this experience began relative to the session. |
| `sstim:hasOscillationStateContext` | data | common | sstim:NeuralOscillationType → XMLSchema:string | Behavioural or physiological state in which this rhythm is characteristically observed, such as eyes closed or slow-wave sleep. |
| `sstim:hasPerceivedRelatedness` | object | session | sstim:UnwantedExperienceObservation → sstim:PerceivedRelatedness | Records whether the participant perceived this experience as connected to the session. |
| `sstim:hasPersistence` | object | session | sstim:UnwantedExperienceObservation → sstim:ExperiencePersistence | Records how long the experience persisted, as a controlled category. |
| `sstim:hasProgression` | object | common | sstim:StimulusMagnitude → sstim:MagnitudeProgression | How this magnitude changes over the course; the magnitude itself states its value at the start. |
| `sstim:hasPropositionForm` | object | evidence | — → sstim:EvidencePropositionForm | The single controlled logical form of an assessment proposition. |
| `sstim:hasPublicClaimLevel` | object | evidence | sstim:Preset → sstim:PublicClaimLevel | Links a preset to the highest public-facing claim level its user-facing copy uses. The legality constraint in PresetShape checks that supporting… |
| `sstim:hasRenderingMechanism` | object | stimulus | sstim:SignalRendering → sstim:RenderingMechanism | How the rendering produces the signal in this channel: amplitude modulation of a carrier, a binaural or monaural beat, direct presentation. |
| `sstim:hasRenderingPresence` | object | stimulus | sstim:SignalRendering → sstim:RenderingPresence | Whether this rendering puts the signal physically into the world or produces it perceptually. Required on every rendering, because evidence does not… |
| `sstim:hasReportPhase` | object | session | sstim:SelfReport → sstim:SelfReportPhase | Identifies the single collection phase of a session-associated self-report. |
| `sstim:hasReportedSeverity` | object | session | sstim:UnwantedExperienceObservation → sstim:ReportedSeverity | Records how severe the participant said this experience was. |
| `sstim:hasReproducibilityLevel` | object | session | sstim:SessionSpecification → sstim:ReproducibilityLevel | States which reproduction claim this specification supports. Required to be stated rather than assumed: this class's own definition promises fully… |
| `sstim:hasResolutionState` | object | session | sstim:UnwantedExperienceObservation → sstim:ExperienceResolution | Records the state the experience reached. |
| `sstim:hasResponseAction` | object | session | sstim:UnwantedExperienceObservation → sstim:ExperienceResponseAction | Records what the participant did in response. |
| `sstim:hasResponseState` | object | session | sstim:ParticipantObservation → sstim:ResponseState | States why this observation does or does not carry a value. Required on every observation: an observation whose absence of value is unexplained… |
| `sstim:hasReviewDecision` | object | evidence | — → sstim:ReviewDecisionValue | The outcome of a review decision: confirm, request revision, or reject. |
| `sstim:hasReviewStatus` | object | evidence | — → sstim:ReviewStatus | **deprecated** → `sstim:EvidenceReviewDecision`. Deprecated: review state is derived from immutable EvidenceReviewDecision records, not stored as a mutable status. A non-authoritative 0.7… |
| `sstim:hasReviewerRelationship` | object | evidence | — → sstim:ReviewerRelationship | The reviewer's relationship to the assessed work: self, same organization, external, or unknown. |
| `sstim:hasSchedule` | object | technique | sstim:StimulationProtocol | sstim:StudyArm → sstim:StimulationSchedule | Links a protocol, or one of its arms, to the schedule on which it delivers stimulation. An arm's own schedule applies to that arm; otherwise the… |
| `sstim:hasScheduleSegment` | object | technique | sstim:StimulationSchedule → sstim:ScheduleSegment | Links a schedule to one of the ordered segments a trial, or a session without trials, passes through. |
| `sstim:hasSelfReport` | object | session | sstim:SessionInstance → sstim:SelfReport | Links a session instance to zero or more consent-governed self-reports collected at explicit phases. Multiple reports support pre/post and follow-up… |
| `sstim:hasSessionEvent` | object | session | sstim:SessionInstance → sstim:SessionEvent | Links a recorded execution to the occurrences observed during it. Order is carried by each event's offset rather than by the order of these… |
| `sstim:hasSignal` | object | stimulus | sstim:StimulusSpecification → sstim:StimulationSignal | Links a stimulus specification to a signal it describes. A specification may carry several, and several channels may render the same one. |
| `sstim:hasSignalRendering` | object | stimulus | sstim-ex:StimulusChannel → sstim:SignalRendering | Links a stimulus channel to a rendering it presents. |
| `sstim:hasSignalShape` | object | stimulus | sstim:StimulationSignal → sstim:SignalShape | The form of the signal: a periodic shape, an envelope, noise, or a sampled recording. |
| `sstim:hasSourceGovernanceRecord` | object | evidence | — → sstim:SourceGovernanceRecord | Links a governed research output to its single immutable source-governance record. |
| `sstim:hasStimulationTarget` | object | stimulus | sstim:StimulusSpecification | sstim:SessionSpecification → BFO_0000040 | BFO_0000029 | What the stimulation is directed at: a person, a non-human animal, a plant, an object or material, or a place. Absence is meaningful and permitted —… |
| `sstim:hasStimulusChannel` | object | stimulus | sstim:StimulusSpecification → sstim-ex:StimulusChannel | Links a specification to a channel through which stimulation reaches the subject. |
| `sstim:hasStimulusTemporalStructure` | object | technique | sstim:StimulationTechnique → sstim:StimulusTemporalStructure | Links a stimulation technique to one or more controlled descriptions of its temporal organization, such as periodic, quasi-periodic, aperiodic,… |
| `sstim:hasStudyArm` | object | technique | sstim:StimulationProtocol → sstim:StudyArm | Links a protocol to one of its arms. |
| `sstim:hasStudyPopulation` | object | evidence | sstim:StimulationProtocol | sstim:StudyArm → sstim:PopulationDescriptor | Links a protocol, or one of its arms, to the population it is designed for or was carried out in, such as people with mild Alzheimer's dementia or a… |
| `sstim:hasTimingAuthority` | object | session | sstim:SessionInstance → sstim:TimingAuthority | Identifies the single timing surface whose readings produced this execution's clock origin and event offsets. |
| `sstim:hasTypicalFrequencyBand` | object | common | sstim:NeuralOscillationType → sstim:FrequencyBand | Links a named neural oscillation to the conventional Hz ambit by which it is usually delimited. The ambit is a measurement convention rather than a… |
| `sstim:hzMax` | data | stimulus | sstim:FrequencyBand | sstim:StimulationSignal → XMLSchema:decimal | Upper bound (inclusive) of a frequency extent in Hz, whether that extent is a named band or the extent a signal occupies. |
| `sstim:hzMin` | data | stimulus | sstim:FrequencyBand | sstim:StimulationSignal → XMLSchema:decimal | Lower bound (inclusive) of a frequency extent in Hz, whether that extent is a named band or the extent a signal occupies. |
| `sstim:implementsFramework` | object | technique | sstim:SensoryStimulationImplementation → sstim:SensoryStimulationFramework | Links an implementation to the framework it realizes. |
| `sstim:implementsProtocol` | object | technique | sstim:SensoryStimulationImplementation → sstim:SensoryStimulationProtocol | Links an implementation to a protocol it realizes. |
| `sstim:impliesPresence` | object | stimulus | sstim:RenderingMechanism → sstim:RenderingPresence | The presence a mechanism necessarily produces. Whether a signal physically reaches the subject or is constructed by the nervous system is a fact… |
| `sstim:inGroup` | object | patch-studio | sstim:Preset → sstim:PresetGroup | **deprecated** → `bsc-v:inGroup`. Links a preset to its group classification. Each preset belongs to exactly one group. |
| `sstim:incorporatesTechnique` | object | technique | sstim:SensoryStimulationFramework → sstim:SensoryStimulationTechnique | Links a sensory stimulation framework to a pre-existing, vendor-neutral technique that it uses but did not originate. Distinct from… |
| `sstim:independencePolicy` | object | evidence | — → prov:Plan | The named policy whose criteria an independence determination applied. Required for independent and not-independent determinations. |
| `sstim:initialVolume` | data | patch-studio | sstim:AudioTrack → XMLSchema:decimal | Initial output gain or amplitude of an audio track. |
| `sstim:instrumentVersion` | data | session | sstim:ObservationInstrument → XMLSchema:string | Version of the instrument as administered. Answers collected under different versions are not directly comparable. |
| `sstim:intendedNeuralPhenomenon` | object | neuromodulation | — → sstim:NeuralPhenomenon | Links a stimulation process, technique, protocol, or intervention to the functional neural phenomenon it is intended to affect. Records target… |
| `sstim:intendedNeuralSystem` | object | neuromodulation | — → sstim:NeuralSystem | Links a stimulation process, technique, protocol, or intervention to the distributed neural system it is intended to engage. Independent of the… |
| `sstim:intendedNeuralTargetSite` | object | neuromodulation | — → sstim:NeuralTargetSite | Links a stimulation process, technique, protocol, or intervention to the broad nervous-system site it is intended to engage. Records target… |
| `sstim:interStimulusIntervalSeconds` | data | stimulus | sstim:ControlLaw → XMLSchema:decimal | Time from the onset of one stimulus to the onset of the next among the stimuli a single detected event triggers, in seconds. With two stimuli per… |
| `sstim:isBreathReference` | data | patch-studio | sstim:Voice → XMLSchema:boolean | **deprecated** → `sstim:breathGuideTrack`. True iff this voice is the breathing reference (isOn): its oscillation drives the visual breathing animation and haptic pulse. At most one voice per… |
| `sstim:luminanceCdM2` | data | common | sstim-ex:StimulusChannel → XMLSchema:decimal | Luminance presented to the subject, in candelas per square metre. |
| `sstim:magnitudeMaximum` | data | common | sstim:StimulusMagnitude → XMLSchema:decimal | The upper bound of a stated range, in the magnitude's unit. |
| `sstim:magnitudeMinimum` | data | common | sstim:StimulusMagnitude → XMLSchema:decimal | The lower bound of a stated range, in the magnitude's unit, when a source gives a range such as 390 to 400 lux. |
| `sstim:magnitudeQuantity` | object | common | sstim:StimulusMagnitude → sstim:QuantityKind | What the stated magnitude measures. |
| `sstim:magnitudeUnit` | object | common | sstim:StimulusMagnitude → sstim:MeasurementUnit | The unit the stated magnitude is expressed in. It must be one of the units its quantity lists, which a SHACL constraint checks. |
| `sstim:magnitudeValue` | data | common | sstim:StimulusMagnitude → XMLSchema:decimal | The stated value, in the magnitude's unit, when a single value is given. |
| `sstim:martigliAmplitude` | data | patch-studio | sstim:Voice | sstim:ControlTrack → XMLSchema:decimal | **deprecated** → `bsc-v:martigliAmplitude`. Frequency-sweep amplitude (ma) of a Martigli oscillation, in Hz; the carrier(s) sweep ± ma around the center. |
| `sstim:martigliCenterFreq` | data | patch-studio | sstim:Voice → XMLSchema:decimal | **deprecated** → `bsc-v:martigliCenterFreq`. Center frequency (mf0) of a Martigli voice's oscillating tone, in Hz; the frequency sweeps mf0 ± ma. Martigli voices only — Martigli-Binaural uses… |
| `sstim:martigliPeriodFinal` | data | patch-studio | sstim:Voice | sstim:ControlTrack → XMLSchema:decimal | **deprecated** → `bsc-v:martigliPeriodFinal`. Final breathing-cycle duration (mp1) of a Martigli oscillation after the transition, in seconds. |
| `sstim:martigliPeriodInitial` | data | patch-studio | sstim:Voice | sstim:ControlTrack → XMLSchema:decimal | **deprecated** → `bsc-v:martigliPeriodInitial`. Initial breathing-cycle duration (mp0) of a Martigli oscillation, in seconds. Must be >= 3 s when the voice is the breathing reference (isOn). |
| `sstim:martigliTransitionDuration` | data | patch-studio | sstim:Voice → XMLSchema:decimal | **deprecated** → `bsc-v:martigliTransitionDuration`. Time (md) over which the breathing cycle interpolates linearly from mp0 to mp1, in seconds; mp1 is held afterwards. |
| `sstim:masterBrightness` | data | configuration | sstim:SessionSpecification | sstim:Preset → XMLSchema:decimal | Normalized master visual output level, from 0 (dark) to 1 (implementation maximum); an engine control, not a calibrated luminance. The visual… |
| `sstim:masterVolume` | data | configuration | sstim:SessionSpecification | sstim:Preset → XMLSchema:decimal | Normalized master output gain, from 0 (silent) to 1 (implementation maximum); an engine control, not a calibrated sound-pressure level. The… |
| `sstim:measurementDistanceMetres` | data | common | sstim:StimulusMagnitude → XMLSchema:decimal | Distance from the source at which the magnitude is stated, in metres, as a loudspeaker's output is stated at 1 m. |
| `sstim:mechanismNeuralAccessRoute` | object | neuromodulation | sstim:StimulationMechanism → sstim:NeuralAccessRoute | Tags a proposed mechanism with the neural access route it invokes. Hypothesis metadata: it never reclassifies the technique that proposes the… |
| `sstim:mechanismNeuralPhenomenon` | object | neuromodulation | sstim:StimulationMechanism → sstim:NeuralPhenomenon | Tags a proposed mechanism with the functional neural phenomenon it invokes. Hypothesis metadata. |
| `sstim:mechanismNeuralSystem` | object | neuromodulation | sstim:StimulationMechanism → sstim:NeuralSystem | Tags a proposed mechanism with the distributed neural system it invokes. Hypothesis metadata. |
| `sstim:mechanismNeuralTargetSite` | object | neuromodulation | sstim:StimulationMechanism → sstim:NeuralTargetSite | Tags a proposed mechanism with the neural site it invokes. Hypothesis metadata, distinct from a technique's intended target and from an evaluated… |
| `sstim:modifiedAt` | annotation | common | — → XMLSchema:dateTime | Timestamp attached to a mutable annotation record when it was last edited. Ontology and evidence resources should use dct:modified and PROV-O for… |
| `sstim:modifiedBy` | annotation | common | — → — | Identifier attached to a mutable annotation record for the actor that last edited it. Published RDF should use prov:wasAttributedTo for agent… |
| `sstim:neuralAccessRoute` | object | neuromodulation | — → sstim:NeuralAccessRoute | Links a stimulation process, technique, protocol, intervention, or stimulus channel to the biological route through which its neural target is… |
| `sstim:noteCount` | data | patch-studio | sstim:AudioTrack | sstim:ControlTrack → XMLSchema:integer | Number of notes or sequence positions in one cycle of a repeating sequence. |
| `sstim:noteDurationFraction` | data | patch-studio | sstim:AudioTrack → XMLSchema:decimal | Fraction of a rhythmic pulse occupied by the active note envelope. |
| `sstim:observedBooleanValue` | data | session | sstim:ParticipantObservation → XMLSchema:boolean | The value the participant supplied to a yes/no item. |
| `sstim:observedOrdinalValue` | data | session | sstim:ParticipantObservation → XMLSchema:integer | The value the participant supplied on an ordinal scale. Interpretable only together with the scale bounds and anchor labels recorded beside it. |
| `sstim:observedTextValue` | data | session | sstim:ParticipantObservation → XMLSchema:string | Free text the participant supplied, such as a stated goal in their own words. |
| `sstim:octaveSpan` | data | patch-studio | sstim:AudioTrack → XMLSchema:decimal | Pitch span covered by a note sequence, in octaves. Zero means every note sounds at the base frequency. |
| `sstim:onsetOffsetSeconds` | data | session | sstim:UnwantedExperienceObservation → XMLSchema:decimal | Where on the session's timing context the experience began, when it began during the session and the participant could place it. |
| `sstim:outcomeNeuralAccessRoute` | object | neuromodulation-evidence | sstim:EvidenceOutcomeConcept → sstim:NeuralAccessRoute | Tags an evidence outcome concept with the neural access route the finding is about. This is how a demonstrated route that competes with a… |
| `sstim:outcomeNeuralPhenomenon` | object | neuromodulation-evidence | sstim:EvidenceOutcomeConcept → sstim:NeuralPhenomenon | Tags an evidence outcome concept with the functional neural phenomenon the finding is about. This is the join that makes evidence about neural… |
| `sstim:outcomeNeuralSystem` | object | neuromodulation-evidence | sstim:EvidenceOutcomeConcept → sstim:NeuralSystem | Tags an evidence outcome concept with the distributed neural system the finding is about. |
| `sstim:outcomeNeuralTargetSite` | object | neuromodulation-evidence | sstim:EvidenceOutcomeConcept → sstim:NeuralTargetSite | Tags an evidence outcome concept with the neural site the finding is about, which may differ from the intended target site of the technique assessed. |
| `sstim:panPosition` | data | patch-studio | sstim:AudioTrack → XMLSchema:decimal | Stereo position from left to right. |
| `sstim:parameterValueAfter` | data | session | sstim:SessionEvent → XMLSchema:decimal | The value the changed quantity held immediately after this event, in the unit the parameter kind is measured in. On a safety-limit event this is the… |
| `sstim:parameterValueBefore` | data | session | sstim:SessionEvent → XMLSchema:decimal | The value the changed quantity held immediately before this event. On a safety-limit event this is the value that was requested, which is the half a… |
| `sstim:participantEngagementMode` | object | technique | — → sstim:ParticipantEngagementMode | Links a stimulation or neuromodulation process, technique, or protocol to the degree and kind of active participation it requires of the individual.… |
| `sstim:permittedUseScope` | data | evidence | — → 22-rdf-syntax-ns:langString | The permitted use and release scope of a governed research output as evidence. |
| `sstim:permutationFunction` | data | patch-studio | sstim:Voice → XMLSchema:integer | **deprecated** → `bsc-v:permutationFunction`. Permutation function selector for sequence ordering. Values match the skos:notation of sstim-v:PermutationFunctionScheme members (0=shuffle,… |
| `sstim:platformDeliverable` | data | common | sstim:SensoryModality → XMLSchema:boolean | Whether this modality is deliverable via standard consumer digital platforms without dedicated hardware. |
| `sstim:populationCondition` | object | evidence | sstim:PopulationDescriptor → — | A health condition that defines membership of a population, identified by an external IRI such as a MeSH descriptor. Describes who a protocol was… |
| `sstim:populationTaxon` | object | evidence | sstim:PopulationDescriptor → — | The organism taxon of a population, identified by an NCBI Taxonomy IRI such as http://purl.obolibrary.org/obo/NCBITaxon_10090 for the house mouse. |
| `sstim:presetVersion` | data | configuration | sstim:Preset → XMLSchema:string | Semantic version string (X.Y.Z) of this preset. |
| `sstim:primaryAffect` | data | session | sstim:SelfReport → XMLSchema:integer | Affect rating at the report's declared collection phase, from 1 (very negative) to 5 (very positive). |
| `sstim:primaryFrequencyBand` | object | configuration | sstim:Preset → sstim:FrequencyBand | The single primary band among a preset's sstim:targetsFrequencyBand values, when more than one is declared. RDF property values carry no order, so… |
| `sstim:progressionIntervalUnit` | object | common | sstim:MagnitudeProgression → sstim:MeasurementUnit | The calendar unit of the progression interval: day, week or month. |
| `sstim:progressionIntervalValue` | data | common | sstim:MagnitudeProgression → XMLSchema:decimal | How often a step is applied: every this many of sstim:progressionIntervalUnit. |
| `sstim:progressionLimit` | object | common | sstim:MagnitudeProgression → sstim:StimulusMagnitude | The value the progression may not pass, stated as a magnitude of its own because it may be in another quantity: a tempo set relative to each… |
| `sstim:progressionStepMaximum` | data | common | sstim:MagnitudeProgression → XMLSchema:decimal | The largest change applied at a step, when the source gives a range of steps. |
| `sstim:progressionStepMinimum` | data | common | sstim:MagnitudeProgression → XMLSchema:decimal | The smallest change applied at a step, when the source gives a range of steps. |
| `sstim:progressionStepUnit` | object | common | sstim:MagnitudeProgression → sstim:MeasurementUnit | The unit of each step. A step in percent is a percentage of the magnitude's value at that point; a step in any other unit is an amount added in that… |
| `sstim:progressionStepValue` | data | common | sstim:MagnitudeProgression → XMLSchema:decimal | The change applied at each step, in sstim:progressionStepUnit. A progression states either one step or both bounds of a range of steps. |
| `sstim:promptIdentifier` | data | session | sstim:ParticipantObservation → XMLSchema:string | Stable identifier of the question as shown, within its instrument. |
| `sstim:promptText` | data | session | sstim:ParticipantObservation → XMLSchema:string | The exact wording shown to the participant. |
| `sstim:proposedMechanism` | object | technique | sstim:StimulationTechnique → sstim:StimulationMechanism | Links a stimulation technique to a controlled mechanism category proposed to explain a response. The relation records a hypothesis or evidence… |
| `sstim:propositionDigest` | data | evidence | — → XMLSchema:string | An immutable content digest identifying the exact proposition when text alone is insufficient. |
| `sstim:propositionOutcome` | object | evidence | — → sstim:EvidenceOutcomeConcept | The single identified outcome concept an assessment proposition is about. |
| `sstim:propositionSubject` | object | evidence | — → sstim:Preset | sstim:StimulationTechnique | The single subject of an assessment proposition; must match the assessment's evaluatesSubject value. |
| `sstim:propositionText` | data | evidence | — → 22-rdf-syntax-ns:langString | The exact language-tagged text of an atomic assessment proposition. |
| `sstim:protocolStudyDesign` | object | evidence | sstim:StimulationProtocol → sstim:StudyDesign | The design of the study a protocol belongs to, using the study-design values evidence bases use: a randomized controlled trial, a preclinical… |
| `sstim:pulseRateHz` | data | patch-studio | sstim:AudioTrack | sstim:ControlTrack → XMLSchema:decimal | Rhythmic pulse or sequence step rate in Hz. |
| `sstim:quantityUnit` | object | common | sstim:QuantityKind → sstim:MeasurementUnit | A unit in which this kind of quantity may be stated. A magnitude stating its quantity in any other unit is rejected, so sound pressure cannot be… |
| `sstim:recommendedAction` | data | common | sstim:CautionTag → XMLSchema:string | Plain-language action an interface should present when a caution applies, such as reduce intensity, disable a channel, stop, or avoid the context. |
| `sstim:referenceKey` | data | evidence | sstim:PublicSafeReference → XMLSchema:string | Short uppercase key (e.g. 'INGENDOH_2023') by which running text, such as a preset's description, cites the reference. |
| `sstim:referencesPreset` | object | session | sstim:SessionSpecification → sstim:Preset | Links a session specification to the preset it executes. |
| `sstim:refractoryPeriodSeconds` | data | stimulus | sstim:ControlLaw → XMLSchema:decimal | Time after a stimulation sequence during which the control law ignores new events, in seconds. |
| `sstim:relativeQuantity` | object | common | sstim:StimulusMagnitude → sstim:QuantityKind | The kind of quantity a subject-relative magnitude sets, which is also the kind of the participant measure it is stated against: the tempo of a cue… |
| `sstim:relativeToParticipantMeasure` | object | common | sstim:StimulusMagnitude → sstim:ParticipantReference | The measure of the subject's own that a subject-relative magnitude is stated against. Present exactly when the stage is subject-relative, which a… |
| `sstim:renderingCarrierHz` | data | stimulus | sstim:SignalRendering → XMLSchema:decimal | The carrier frequency this rendering uses, where it needs one. A carrier exists because of a limitation of the sense being addressed and not because… |
| `sstim:rendersOntoParameter` | object | stimulus | sstim:SignalRendering → sstim:RenderableParameter | The parameter the signal drives — amplitude, frequency, luminance, spatial position, vibration intensity. This is also how one layer modulates… |
| `sstim:rendersSignal` | object | stimulus | sstim:SignalRendering → sstim:StimulationSignal | The single signal this rendering delivers. Two renderings naming one signal are the assertion that two channels deliver the same thing. |
| `sstim:reportedAs` | data | common | sstim:StimulusMagnitude → XMLSchema:string | The source's own words for a reported value, kept verbatim, such as "60 dB" or "390-400 lux at the participant's eyes". Required for a reported… |
| `sstim:reportedConfidence` | data | session | sstim:ParticipantObservation → XMLSchema:decimal | How confident the participant said they were in their own answer, from 0 to 1, where the instrument collects it. |
| `sstim:reportsUnwantedExperience` | object | session | sstim:ParticipantObservation → sstim:UnwantedExperienceObservation | Links the observation that asked about unwanted experiences to the experiences the participant described. The asking is an observation with its own… |
| `sstim:requiresEvidenceTierRank` | data | evidence | sstim:PublicClaimLevel → XMLSchema:integer | Minimum sstim:tierRank of supporting evidence required to assert at this claim level on a public surface. 0 = no evidence required… |
| `sstim:reviewRubric` | object | evidence | — → prov:Plan | The immutable rubric or policy revision a review decision was made under. |
| `sstim:reviewedBy` | data | evidence | — → XMLSchema:string | **deprecated** → `http://www.w3.org/ns/prov#qualifiedAssociation`. Deprecated: reviewer identity and role live on the review activity's prov:qualifiedAssociation as agent IRIs, not name literals. A non-authoritative… |
| `sstim:reviewsAssessment` | object | evidence | — → sstim:EvidenceAssessmentClaim | The single assessment revision an evidence review decision is about; must equal the revision its generating review activity used. |
| `sstim:rotationSpeed` | data | patch-studio | sstim:SessionSpecification | sstim:VisualTrack → XMLSchema:decimal | Visual rotation rate or angular speed. |
| `sstim:scaleMaximum` | data | session | sstim:ParticipantObservation → XMLSchema:integer | Highest value the scale offered, as presented. |
| `sstim:scaleMaximumLabel` | data | session | sstim:ParticipantObservation → XMLSchema:string | Anchor text shown at the high end of the scale. |
| `sstim:scaleMinimum` | data | session | sstim:ParticipantObservation → XMLSchema:integer | Lowest value the scale offered, as presented. |
| `sstim:scaleMinimumLabel` | data | session | sstim:ParticipantObservation → XMLSchema:string | Anchor text shown at the low end of the scale, without which the number is not interpretable. |
| `sstim:scheduledStart` | data | session | sstim:SessionSpecification → XMLSchema:dateTime | Intended start time of the session. A property of the plan, not of any execution: sstim:SessionInstance records when a session actually ran. |
| `sstim:scopeComparator` | object | evidence | — → sstim:ComparatorDescriptor | sstim:ScopeMarker | The identified comparison condition of the proposition scope, or an explicit marker. |
| `sstim:scopeInterventionOrContext` | object | evidence | — → sstim:Preset | sstim:StimulationTechnique | sstim:StimulationProtocol | sstim:StimulationIntervention | sstim-ex:ExperimentContext | sstim-ex:ExposureProfile | sstim:ScopeMarker | The identified intervention, technique, protocol, context, or exposure profile the proposition scope covers, or an explicit marker. |
| `sstim:scopePopulationOrModel` | object | evidence | — → sstim:PopulationDescriptor | sstim:StudyModel | sstim:ScopeMarker | A named population descriptor or study model of the proposition scope, or an explicit marker. |
| `sstim:scopeSensoryModality` | object | evidence | — → sstim:SensoryModality | sstim:ScopeMarker | A named sensory modality of the proposition scope, or an explicit unknown / not-reported / not-applicable marker. |
| `sstim:searchCoverageEnd` | data | evidence | — → XMLSchema:date | The latest date the search covered; the as-of date of a scoped search finding. |
| `sstim:searchCoverageStart` | data | evidence | — → XMLSchema:date | The earliest publication date the search covered, when bounded. |
| `sstim:searchDigest` | data | evidence | — → XMLSchema:string | A content digest of the search record's result set or export. |
| `sstim:searchEligibilityCriteria` | data | evidence | — → 22-rdf-syntax-ns:langString | The eligibility criteria applied to search results. |
| `sstim:searchQuery` | data | evidence | — → XMLSchema:string | The exact query string executed by an evidence search. |
| `sstim:searchResultCount` | data | evidence | — → XMLSchema:integer | The number of results the executed search returned. |
| `sstim:searchSource` | data | evidence | — → XMLSchema:string | A database or source searched, one value per source. |
| `sstim:segmentDurationSeconds` | data | technique | sstim:ScheduleSegment → XMLSchema:decimal | How long the segment lasts, in seconds. |
| `sstim:segmentOrder` | data | technique | sstim:ScheduleSegment → XMLSchema:integer | The position of the segment within its schedule, counting from 1. Positions are unique within a schedule. |
| `sstim:segmentRole` | object | technique | sstim:ScheduleSegment → sstim:SegmentRole | The part the segment plays: cue, stimulation, rest or baseline. |
| `sstim:segmentStimulus` | object | technique | sstim:ScheduleSegment → sstim:StimulusSpecification | The stimulus specification a stimulation segment presents for its duration. A cue, rest or baseline segment usually presents none. |
| `sstim:sessionClockOffsetSeconds` | data | session | sstim:SessionEvent | sstim:SelfReport → XMLSchema:decimal | Seconds elapsed on the session's timing context between the clock origin recorded on the session instance and this occurrence. Offsets order the… |
| `sstim:sessionCount` | data | technique | sstim:StimulationSchedule → XMLSchema:integer | How many sessions the schedule contains in all. |
| `sstim:sessionDurationSeconds` | data | technique | sstim:StimulationSchedule → XMLSchema:decimal | How long one scheduled session lasts, in seconds. |
| `sstim:sessionsPerDay` | data | technique | sstim:StimulationSchedule → XMLSchema:decimal | How many sessions the schedule places in one day. |
| `sstim:signalCoversBand` | object | common | sstim:StimulationSignal → sstim:FrequencyBand | The signal's frequency extent contains the whole of this named band — broadband noise covering theta, for instance. The converse of… |
| `sstim:signalOverlapsBand` | object | common | sstim:StimulationSignal → sstim:FrequencyBand | The signal's frequency extent and the band intersect, with neither containing the other. Recorded rather than inferred, because a partial overlap is… |
| `sstim:signalSourceAsset` | object | stimulus | sstim:StimulationSignal → IAO_0000030 | The recorded material a sampled signal is taken from — a violin note, a voice, rainfall. Required when the shape is sampled and meaningless… |
| `sstim:signalWithinBand` | object | common | sstim:StimulationSignal → sstim:FrequencyBand | The signal's whole frequency extent lies inside this named band. A point signal such as 10 Hz within alpha is the ordinary case. |
| `sstim:sleepiness` | data | session | sstim:SelfReport → XMLSchema:integer | Sleepiness rating at the report's declared collection phase, from 1 (alert) to 5 (very drowsy). |
| `sstim:soundPressureLevelDb` | data | common | sstim-ex:StimulusChannel → XMLSchema:decimal | Sound pressure level at the subject's ear, in decibels SPL. This is the quantity sstim:masterVolume is not: a normalized engine gain is not a level,… |
| `sstim:specifiedBy` | object | configuration | sstim:Preset → sstim:StimulusSpecification | Links an engine configuration to the stimulus specification it realises. |
| `sstim:stimulationDeliveryApproach` | object | common | — → sstim:StimulationDeliveryApproach | Links a stimulation process, technique, protocol, or intervention to a coarse operational description of how the input is introduced or the… |
| `sstim:stimulationIntensity` | data | patch-studio | sstim:SessionSpecification | sstim:HapticTrack → XMLSchema:decimal | Strength of haptic or sensory output. |
| `sstim:stimuliPerTrigger` | data | stimulus | sstim:ControlLaw → XMLSchema:integer | How many stimuli the control law delivers for each detected event. |
| `sstim:stimulusRegime` | data | stimulus | sstim:StimulusSpecification → XMLSchema:string | Which kind of description this is: "determinate" when the stimulus is fixed in advance, "stochastic" when the specification describes a generating… |
| `sstim:studyPopulation` | data | evidence | — → XMLSchema:string | **deprecated** → `sstim:basisPopulationNote`, `sstim:basisStudyPopulation`. Deprecated: use the identified sstim:basisStudyPopulation descriptor plus sstim:basisPopulationNote on the qualified basis. Appears only in the… |
| `sstim:subjectiveQuality` | data | session | sstim:SelfReport → XMLSchema:integer | Subjective quality rating for the associated session, normally collected after delivery, from 1 (poor) to 5 (excellent). |
| `sstim:supportsRelation` | object | evidence | — → sstim:Preset | sstim:StimulationTechnique | **deprecated** → `sstim:evaluatesSubject`. Deprecated: the property name encodes a supporting direction the claim may not have. Use sstim:evaluatesSubject; direction lives exclusively in… |
| `sstim:targetOscillationPhase` | object | stimulus | sstim:ControlLaw → sstim:OscillationPhaseTarget | The part of the tracked rhythm's cycle at which the control law aims to deliver its stimulus. |
| `sstim:targetsFrequencyBand` | object | configuration | sstim:Preset → sstim:FrequencyBand | Links a preset to 1–2 target frequency bands. RDF property values are unordered; use sstim:primaryFrequencyBand to identify which one is primary. |
| `sstim:techniqueModality` | object | technique | sstim:SensoryStimulationTechnique → sstim:SensoryModality | Coarse legacy/convenience relation linking a sensory stimulation technique to broad sensory modality tags. Use the SSTIM exposure module when… |
| `sstim:tempoBpm` | data | patch-studio | sstim:SessionSpecification | sstim:Preset → XMLSchema:decimal | Optional authoring tempo in beats per minute. |
| `sstim:thresholdUpdateIntervalSeconds` | data | stimulus | sstim:ControlLaw → XMLSchema:decimal | How often an adaptive detection threshold is recomputed from the measured signal, in seconds. A control law that states it has an adaptive… |
| `sstim:thresholdWindowSeconds` | data | stimulus | sstim:ControlLaw → XMLSchema:decimal | The span of the most recent measured signal from which an adaptive detection threshold is recomputed, in seconds, such as the preceding 5 s. |
| `sstim:tierRank` | data | evidence | sstim:EvidenceTierValue → XMLSchema:integer | Ordinal rank 1–6 for SPARQL ORDER BY. Speculative=1, Anecdotal=2, Preliminary=3, Moderate=4, Strong=5, Established=6. |
| `sstim:trackedOscillation` | object | common | sstim:ControlLaw → sstim:NeuralOscillationType | The named rhythm whose phase a control law follows, such as the sleep slow oscillation. Declared here rather than beside the control law because… |
| `sstim:trialsPerBlock` | data | technique | sstim:StimulationSchedule → XMLSchema:integer | How many trials one block of a session contains, each trial being one pass through the schedule's ordered segments. |
| `sstim:triggerCondition` | data | common | sstim:CautionTag → XMLSchema:string | Machine-readable-content companion text describing the stimulus feature, context, or user state that activates a caution. |
| `sstim:triggerDelayReference` | object | common | sstim:ControlLaw → sstim:ParticipantReference | The subject's own measure the trigger delay is set to when it is calibrated for each subject rather than fixed: the delay equals that measure, such… |
| `sstim:triggerDelaySeconds` | data | stimulus | sstim:ControlLaw → XMLSchema:decimal | Time from the detected event to the first stimulus, in seconds. A delay is how a law reaches a later phase than the one it detects: detecting a… |
| `sstim:usesSpecification` | object | session | sstim:SessionInstance → sstim:SessionSpecification | Links a recorded session execution to the single immutable session specification it realizes. |
| `sstim:usesTechnique` | object | technique | sstim:StimulationProtocol → sstim:StimulationTechnique | Links a stimulation protocol to a technique used by the protocol. Naming a method does not make the protocol sensory, nor imply that any framework… |
| `sstim:valueBasis` | object | common | sstim:StimulusMagnitude → sstim:ValueBasis | How the stated value is known: specified, measured, reported by a source, or modelled. |
| `sstim:visualDensity` | data | patch-studio | sstim:SessionSpecification | sstim:VisualTrack → XMLSchema:decimal | Density of rendered visual elements. |
| `sstim:visualSideCount` | data | patch-studio | sstim:SessionSpecification | sstim:VisualTrack → XMLSchema:integer | Number of sides used by a geometric visual form. |

## Concepts

Controlled values. A schema offering a controlled value that is not here is minting one (audit finding KR-17).

| Concept | Category | Module | Notation | Status |
|---|---|---|---|---|
| `sstim-eco:citedAuthor` | sstim-eco:RelationshipType | ecosystem | cited-author |  |
| `sstim-eco:contributor` | sstim-eco:RelationshipType | ecosystem | contributor |  |
| `sstim-eco:ecosystemContributor` | sstim-eco:RelationshipType | ecosystem | ecosystem-contributor |  |
| `sstim-eco:funder` | sstim-eco:ImplementationResponsibilityType, sstim-eco:RelationshipType | ecosystem | funder |  |
| `sstim-eco:implementationDeveloper` | sstim-eco:ImplementationResponsibilityType, sstim-eco:RelationshipType | ecosystem | implementation-developer |  |
| `sstim-eco:implementationMaintainer` | sstim-eco:ImplementationResponsibilityType, sstim-eco:RelationshipType | ecosystem | implementation-maintainer |  |
| `sstim-eco:implementationOperator` | sstim-eco:ImplementationResponsibilityType, sstim-eco:RelationshipType | ecosystem | implementation-operator |  |
| `sstim-eco:implementationProvider` | sstim-eco:ImplementationResponsibilityType, sstim-eco:RelationshipType | ecosystem | implementation-provider |  |
| `sstim-eco:implementationPublisher` | sstim-eco:ImplementationResponsibilityType, sstim-eco:RelationshipType | ecosystem | implementation-publisher |  |
| `sstim-eco:institutionalHost` | sstim-eco:ImplementationResponsibilityType, sstim-eco:RelationshipType | ecosystem | institutional-host |  |
| `sstim-eco:organizationMember` | sstim-eco:RelationshipType | ecosystem | organization-member |  |
| `sstim-eco:outcomeAcknowledged` | sstim-eco:EngagementOutcome | ecosystem | acknowledged |  |
| `sstim-eco:outcomeChangesRequested` | sstim-eco:EngagementOutcome | ecosystem | changes-requested |  |
| `sstim-eco:outcomeConsentDeclined` | sstim-eco:EngagementOutcome | ecosystem | consent-declined |  |
| `sstim-eco:outcomeConsentGranted` | sstim-eco:EngagementOutcome | ecosystem | consent-granted |  |
| `sstim-eco:outcomeConsentWithdrawn` | sstim-eco:EngagementOutcome | ecosystem | consent-withdrawn |  |
| `sstim-eco:outcomeNotificationFailed` | sstim-eco:EngagementOutcome | ecosystem | notification-failed |  |
| `sstim-eco:outcomeNotificationSent` | sstim-eco:EngagementOutcome | ecosystem | notification-sent |  |
| `sstim-eco:outcomeObjected` | sstim-eco:EngagementOutcome | ecosystem | objected |  |
| `sstim-eco:outcomePublicationApproved` | sstim-eco:EngagementOutcome | ecosystem | publication-approved |  |
| `sstim-eco:outcomePublicationWithheld` | sstim-eco:EngagementOutcome | ecosystem | publication-withheld |  |
| `sstim-eco:outcomeRecordAmended` | sstim-eco:EngagementOutcome | ecosystem | record-amended |  |
| `sstim-eco:outcomeRemovalRequested` | sstim-eco:EngagementOutcome | ecosystem | removal-requested |  |
| `sstim-eco:peerProject` | sstim-eco:RelationshipType | ecosystem | peer-project |  |
| `sstim-eco:purposeArchivalPublication` | sstim-eco:EcosystemPurpose | ecosystem | archival-publication |  |
| `sstim-eco:purposeLivePublication` | sstim-eco:EcosystemPurpose | ecosystem | live-publication |  |
| `sstim-eco:purposeOutreach` | sstim-eco:EcosystemPurpose | ecosystem | outreach |  |
| `sstim-eco:purposePublicAttribution` | sstim-eco:EcosystemPurpose | ecosystem | public-attribution |  |
| `sstim-eco:purposePublicDiscovery` | sstim-eco:EcosystemPurpose | ecosystem | public-discovery |  |
| `sstim-eco:referencedSource` | sstim-eco:RelationshipType | ecosystem | referenced-source |  |
| `sstim-eco:researchCollaborator` | sstim-eco:RelationshipType | ecosystem | research-collaborator |  |
| `sstim-eco:scientificAdvisor` | sstim-eco:RelationshipType | ecosystem | scientific-advisor |  |
| `sstim-eco:stakeholder` | sstim-eco:RelationshipType | ecosystem | stakeholder |  |
| `sstim-eco:standardsBody` | sstim-eco:RelationshipType | ecosystem | standards-body |  |
| `sstim-eco:toolVendor` | sstim-eco:RelationshipType | ecosystem | tool-vendor |  |
| `sstim-ex:audioNoiseBlackSilence` | sstim-ex:AudioNoiseColor | exposure | black-silence |  |
| `sstim-ex:audioNoiseBlue` | sstim-ex:AudioNoiseColor | exposure | blue |  |
| `sstim-ex:audioNoiseBrownRed` | sstim-ex:AudioNoiseColor | exposure | brown-red |  |
| `sstim-ex:audioNoiseGrey` | sstim-ex:AudioNoiseColor | exposure | grey |  |
| `sstim-ex:audioNoisePink` | sstim-ex:AudioNoiseColor | exposure | pink |  |
| `sstim-ex:audioNoiseVioletPurple` | sstim-ex:AudioNoiseColor | exposure | violet-purple |  |
| `sstim-ex:audioNoiseWhite` | sstim-ex:AudioNoiseColor | exposure | white |  |
| `sstim-ex:boundaryBalanceRisk` | sstim-ex:ComfortBoundary | exposure | balance-risk |  |
| `sstim-ex:boundaryBodyContactComfort` | sstim-ex:ComfortBoundary | exposure | body-contact-comfort |  |
| `sstim-ex:boundaryEnvironmentalAwareness` | sstim-ex:ComfortBoundary | exposure | environmental-awareness |  |
| `sstim-ex:boundaryEyeStrain` | sstim-ex:ComfortBoundary | exposure | eye-strain |  |
| `sstim-ex:boundaryHearingRisk` | sstim-ex:ComfortBoundary | exposure | hearing-risk |  |
| `sstim-ex:boundaryIsolation` | sstim-ex:ComfortBoundary | exposure | isolation |  |
| `sstim-ex:boundaryOpticalRadiation` | sstim-ex:ComfortBoundary | exposure | optical-radiation |  |
| `sstim-ex:boundaryPhotosensitivity` | sstim-ex:ComfortBoundary | exposure | photosensitivity |  |
| `sstim-ex:boundaryThermalComfort` | sstim-ex:ComfortBoundary | exposure | thermal-comfort |  |
| `sstim-ex:capabilityAirflowActuation` | sstim-ex:DeviceCapability | exposure | airflow-actuation |  |
| `sstim-ex:capabilityAmbientRadioEmitter` | sstim-ex:DeviceCapability | exposure | ambient-radio-emitter |  |
| `sstim-ex:capabilityArGlasses` | sstim-ex:DeviceCapability | exposure | ar-glasses |  |
| `sstim-ex:capabilityBodyPositionTracking` | sstim-ex:DeviceCapability | exposure | body-position-tracking |  |
| `sstim-ex:capabilityDisplayFlicker` | sstim-ex:DeviceCapability | exposure | display-flicker |  |
| `sstim-ex:capabilityDisplayLightOutput` | sstim-ex:DeviceCapability | exposure | display-light-output |  |
| `sstim-ex:capabilityFreeViewStereoscopy` | sstim-ex:DeviceCapability | exposure | free-view-stereoscopy |  |
| `sstim-ex:capabilityFullVisualOcclusion` | sstim-ex:DeviceCapability | exposure | full-visual-occlusion |  |
| `sstim-ex:capabilityGravityCueing` | sstim-ex:DeviceCapability | exposure | gravity-cueing |  |
| `sstim-ex:capabilityHapticActuator` | sstim-ex:DeviceCapability | exposure | haptic-actuator |  |
| `sstim-ex:capabilityHeadphones` | sstim-ex:DeviceCapability | exposure | headphones |  |
| `sstim-ex:capabilityHrtfSpatialAudio` | sstim-ex:DeviceCapability | exposure | hrtf-spatial-audio |  |
| `sstim-ex:capabilityInfraredLightOutput` | sstim-ex:DeviceCapability | exposure | infrared-light-output |  |
| `sstim-ex:capabilityJointForceActuation` | sstim-ex:DeviceCapability | exposure | joint-force-actuation |  |
| `sstim-ex:capabilityLiquidGelTactileImmersion` | sstim-ex:DeviceCapability | exposure | liquid-gel-tactile-immersion |  |
| `sstim-ex:capabilityLocomotionInterface` | sstim-ex:DeviceCapability | exposure | locomotion-interface |  |
| `sstim-ex:capabilityMultiDeviceBodyPlacement` | sstim-ex:DeviceCapability | exposure | multi-device-body-placement |  |
| `sstim-ex:capabilityPhoneVibration` | sstim-ex:DeviceCapability | exposure | phone-vibration |  |
| `sstim-ex:capabilityRoomScaleTracking` | sstim-ex:DeviceCapability | exposure | room-scale-tracking |  |
| `sstim-ex:capabilityScentDelivery` | sstim-ex:DeviceCapability | exposure | scent-delivery |  |
| `sstim-ex:capabilitySensorInput` | sstim-ex:DeviceCapability | exposure | sensor-input |  |
| `sstim-ex:capabilityStereoSeparation` | sstim-ex:DeviceCapability | exposure | stereo-separation |  |
| `sstim-ex:capabilityTactileCamera` | sstim-ex:DeviceCapability | exposure | tactile-camera |  |
| `sstim-ex:capabilityTactileDisplay` | sstim-ex:DeviceCapability | exposure | tactile-display |  |
| `sstim-ex:capabilityTasteDelivery` | sstim-ex:DeviceCapability | exposure | taste-delivery |  |
| `sstim-ex:capabilityThermalActuation` | sstim-ex:DeviceCapability | exposure | thermal-actuation |  |
| `sstim-ex:capabilityUltravioletLightOutput` | sstim-ex:DeviceCapability | exposure | ultraviolet-light-output |  |
| `sstim-ex:capabilityVrHeadset` | sstim-ex:DeviceCapability | exposure | vr-headset |  |
| `sstim-ex:capabilityWearableLightArray` | sstim-ex:DeviceCapability | exposure | wearable-light-array |  |
| `sstim-ex:capabilityWearableSpeakerArray` | sstim-ex:DeviceCapability | exposure | wearable-speaker-array |  |
| `sstim-ex:contextBiohacking` | sstim-ex:BiohackingContext | exposure | biohacking |  |
| `sstim-ex:contextBscLabPrototype` | sstim-ex:ExperimentContext | exposure | bsc-lab-prototype | **deprecated** → `sstim-ex:contextImplementationPrototype` |
| `sstim-ex:contextCapabilityBoundary` | sstim-ex:ExperimentContext | exposure | capability-boundary |  |
| `sstim-ex:contextExploratoryNonClinical` | sstim-ex:ExperimentContext | exposure | exploratory-non-clinical |  |
| `sstim-ex:contextImplementationPrototype` | sstim-ex:ExperimentContext | exposure | implementation-prototype |  |
| `sstim-ex:contextSelfObservation` | sstim-ex:ExperimentContext | exposure | self-observation |  |
| `sstim-ex:contextSocialProtocol` | sstim-ex:ExperimentContext | exposure | social-protocol |  |
| `sstim-ex:effectArousal` | sstim-ex:EffectDimension | exposure | arousal |  |
| `sstim-ex:effectBalanceRisk` | sstim-ex:EffectDimension | exposure | balance-risk |  |
| `sstim-ex:effectBloodPressure` | sstim-ex:EffectDimension | exposure | blood-pressure |  |
| `sstim-ex:effectBodyVibration` | sstim-ex:EffectDimension | exposure | body-vibration |  |
| `sstim-ex:effectBreathRate` | sstim-ex:EffectDimension | exposure | breath-rate |  |
| `sstim-ex:effectCalm` | sstim-ex:EffectDimension | exposure | calm |  |
| `sstim-ex:effectDiscomfort` | sstim-ex:EffectDimension | exposure | discomfort |  |
| `sstim-ex:effectEyeStrain` | sstim-ex:EffectDimension | exposure | eye-strain |  |
| `sstim-ex:effectGravityPerception` | sstim-ex:EffectDimension | exposure | gravity-perception |  |
| `sstim-ex:effectHearingRisk` | sstim-ex:EffectDimension | exposure | hearing-risk |  |
| `sstim-ex:effectHeartRate` | sstim-ex:EffectDimension | exposure | heart-rate |  |
| `sstim-ex:effectImmersion` | sstim-ex:EffectDimension | exposure | immersion |  |
| `sstim-ex:effectPhotosensitivityRisk` | sstim-ex:EffectDimension | exposure | photosensitivity-risk |  |
| `sstim-ex:effectPhysiologicalResponse` | sstim-ex:EffectDimension | exposure | physiological-response |  |
| `sstim-ex:effectPleasantness` | sstim-ex:EffectDimension | exposure | pleasantness |  |
| `sstim-ex:effectProprioception` | sstim-ex:EffectDimension | exposure | proprioception |  |
| `sstim-ex:effectSocialConnectedness` | sstim-ex:EffectDimension | exposure | social-connectedness |  |
| `sstim-ex:effectSpatialPresence` | sstim-ex:EffectDimension | exposure | spatial-presence |  |
| `sstim-ex:effectStress` | sstim-ex:EffectDimension | exposure | stress |  |
| `sstim-ex:effectTactileSensation` | sstim-ex:EffectDimension | exposure | tactile-sensation |  |
| `sstim-ex:effectTemperaturePerception` | sstim-ex:EffectDimension | exposure | temperature-perception |  |
| `sstim-ex:gainAudioImmersion` | sstim-ex:PerceptualGain | exposure | audio-immersion |  |
| `sstim-ex:gainBodyVibration` | sstim-ex:PerceptualGain | exposure | body-vibration |  |
| `sstim-ex:gainSocialReflection` | sstim-ex:PerceptualGain | exposure | social-reflection |  |
| `sstim-ex:gainSpatialAudio` | sstim-ex:PerceptualGain | exposure | spatial-audio |  |
| `sstim-ex:gainSpatialPresence` | sstim-ex:PerceptualGain | exposure | spatial-presence |  |
| `sstim-ex:gainStereoDepth` | sstim-ex:PerceptualGain | exposure | stereo-depth |  |
| `sstim-ex:gainTactileImmersion` | sstim-ex:PerceptualGain | exposure | tactile-immersion |  |
| `sstim-ex:gainThermalProximity` | sstim-ex:PerceptualGain | exposure | thermal-proximity |  |
| `sstim-ex:hypothesisInSSTIM` | sstim-ex:KnowledgeStatus | exposure | hypothesisInSSTIM |  |
| `sstim-ex:intervalExponential` | sstim-ex:OnsetIntervalDistribution | exposure | exponential |  |
| `sstim-ex:intervalNormal` | sstim-ex:OnsetIntervalDistribution | exposure | normal |  |
| `sstim-ex:intervalUniform` | sstim-ex:OnsetIntervalDistribution | exposure | uniform |  |
| `sstim-ex:knownInSSTIM` | sstim-ex:KnowledgeStatus | exposure | knownInSSTIM |  |
| `sstim-ex:lossClaimCertainty` | sstim-ex:PerceptualLoss | exposure | claim-certainty |  |
| `sstim-ex:lossComfort` | sstim-ex:PerceptualLoss | exposure | comfort |  |
| `sstim-ex:lossDeliverability` | sstim-ex:PerceptualLoss | exposure | deliverability |  |
| `sstim-ex:lossDeviceFeasibility` | sstim-ex:PerceptualLoss | exposure | device-feasibility |  |
| `sstim-ex:lossEnvironmentalAwareness` | sstim-ex:PerceptualLoss | exposure | environmental-awareness |  |
| `sstim-ex:lossHorizontalField` | sstim-ex:PerceptualLoss | exposure | horizontal-field |  |
| `sstim-ex:lossOutsideVision` | sstim-ex:PerceptualLoss | exposure | outside-vision |  |
| `sstim-ex:mediumAcousticEnergy` | sstim-ex:PhysicalDeliveryMedium | exposure | acoustic-energy |  |
| `sstim-ex:mediumAirConductedSound` | sstim-ex:PhysicalDeliveryMedium | exposure | air-conducted-sound |  |
| `sstim-ex:mediumAirflow` | sstim-ex:PhysicalDeliveryMedium | exposure | airflow |  |
| `sstim-ex:mediumAppliedElectricCurrent` | sstim-ex:PhysicalDeliveryMedium | exposure | applied-electric-current |  |
| `sstim-ex:mediumAppliedElectricField` | sstim-ex:PhysicalDeliveryMedium | exposure | applied-electric-field |  |
| `sstim-ex:mediumAppliedMagneticField` | sstim-ex:PhysicalDeliveryMedium | exposure | applied-magnetic-field |  |
| `sstim-ex:mediumChemicalAgent` | sstim-ex:PhysicalDeliveryMedium | exposure | chemical-agent |  |
| `sstim-ex:mediumContactAcousticVibration` | sstim-ex:PhysicalDeliveryMedium | exposure | contact-acoustic-vibration |  |
| `sstim-ex:mediumElectromagneticField` | sstim-ex:PhysicalDeliveryMedium | exposure | electromagnetic-field |  |
| `sstim-ex:mediumElectromagneticRadiation` | sstim-ex:PhysicalDeliveryMedium | exposure | electromagnetic-radiation |  |
| `sstim-ex:mediumFluidMotion` | sstim-ex:PhysicalDeliveryMedium | exposure | fluid-motion |  |
| `sstim-ex:mediumFocusedUltrasound` | sstim-ex:PhysicalDeliveryMedium | exposure | focused-ultrasound |  |
| `sstim-ex:mediumGustatoryChemicalExposure` | sstim-ex:PhysicalDeliveryMedium | exposure | gustatory-chemical-exposure |  |
| `sstim-ex:mediumInfraredRadiation` | sstim-ex:PhysicalDeliveryMedium | exposure | infrared-radiation |  |
| `sstim-ex:mediumLiquidGelImmersion` | sstim-ex:PhysicalDeliveryMedium | exposure | liquid-gel-immersion |  |
| `sstim-ex:mediumMechanicalForce` | sstim-ex:PhysicalDeliveryMedium | exposure | mechanical-force |  |
| `sstim-ex:mediumMechanicalVibration` | sstim-ex:PhysicalDeliveryMedium | exposure | mechanical-vibration |  |
| `sstim-ex:mediumOlfactoryChemicalExposure` | sstim-ex:PhysicalDeliveryMedium | exposure | olfactory-chemical-exposure |  |
| `sstim-ex:mediumPharmacologicalAgent` | sstim-ex:PhysicalDeliveryMedium | exposure | pharmacological-agent |  |
| `sstim-ex:mediumRespiratoryCue` | sstim-ex:PhysicalDeliveryMedium | exposure | respiratory-cue |  |
| `sstim-ex:mediumRigidSurfaceContact` | sstim-ex:PhysicalDeliveryMedium | exposure | rigid-surface-contact |  |
| `sstim-ex:mediumStereoscopicVisualPresentation` | sstim-ex:PhysicalDeliveryMedium | exposure | stereoscopic-visual-presentation |  |
| `sstim-ex:mediumTextileClothingContact` | sstim-ex:PhysicalDeliveryMedium | exposure | textile-clothing-contact |  |
| `sstim-ex:mediumThermalContact` | sstim-ex:PhysicalDeliveryMedium | exposure | thermal-contact |  |
| `sstim-ex:mediumThermalEnergy` | sstim-ex:PhysicalDeliveryMedium | exposure | thermal-energy |  |
| `sstim-ex:mediumUltravioletRadiation` | sstim-ex:PhysicalDeliveryMedium | exposure | ultraviolet-radiation |  |
| `sstim-ex:mediumVisualLight` | sstim-ex:PhysicalDeliveryMedium | exposure | visual-light |  |
| `sstim-ex:modalityAuditory` | sstim-ex:PerceivedModality | exposure | auditory |  |
| `sstim-ex:modalityGustatory` | sstim-ex:PerceivedModality | exposure | gustatory |  |
| `sstim-ex:modalityInteroceptive` | sstim-ex:PerceivedModality | exposure | interoceptive |  |
| `sstim-ex:modalityMultimodal` | sstim-ex:PerceivedModality | exposure | multimodal |  |
| `sstim-ex:modalityNotDirectlyPerceived` | sstim-ex:PerceivedModality | exposure | not-directly-perceived |  |
| `sstim-ex:modalityOlfactory` | sstim-ex:PerceivedModality | exposure | olfactory |  |
| `sstim-ex:modalityProprioceptive` | sstim-ex:PerceivedModality | exposure | proprioceptive |  |
| `sstim-ex:modalitySocialPerceptual` | sstim-ex:PerceivedModality | exposure | social-perceptual |  |
| `sstim-ex:modalitySomatosensory` | sstim-ex:PerceivedModality | exposure | somatosensory |  |
| `sstim-ex:modalityTactile` | sstim-ex:PerceivedModality | exposure | tactile |  |
| `sstim-ex:modalityVestibular` | sstim-ex:PerceivedModality | exposure | vestibular |  |
| `sstim-ex:modalityVisual` | sstim-ex:PerceivedModality | exposure | visual |  |
| `sstim-ex:noKnownEvidenceInSSTIM` | sstim-ex:KnowledgeStatus | exposure | noKnownEvidenceInSSTIM |  |
| `sstim-ex:notCurrentlyDeliverable` | sstim-ex:KnowledgeStatus | exposure | notCurrentlyDeliverable |  |
| `sstim-ex:notCurrentlyDeliverableByBSCLab` | sstim-ex:KnowledgeStatus | exposure | notCurrentlyDeliverableByBSCLab | **deprecated** → `sstim-ex:notCurrentlyDeliverable` |
| `sstim-ex:notCurrentlyUsed` | sstim-ex:KnowledgeStatus | exposure | notCurrentlyUsed |  |
| `sstim-ex:notCurrentlyUsedInBSCLab` | sstim-ex:KnowledgeStatus | exposure | notCurrentlyUsedInBSCLab | **deprecated** → `sstim-ex:notCurrentlyUsed` |
| `sstim-ex:outsideBSCLabScope` | sstim-ex:KnowledgeStatus | exposure | outsideBSCLabScope | **deprecated** → `sstim-ex:outsideImplementationScope` |
| `sstim-ex:outsideImplementationScope` | sstim-ex:KnowledgeStatus | exposure | outsideImplementationScope |  |
| `sstim-ex:patternAdaptive` | sstim-ex:StimulusPattern | exposure | adaptive |  |
| `sstim-ex:patternBlinking` | sstim-ex:StimulusPattern | exposure | blinking |  |
| `sstim-ex:patternChangingColor` | sstim-ex:StimulusPattern | exposure | changing-color |  |
| `sstim-ex:patternContinuous` | sstim-ex:StimulusPattern | exposure | continuous |  |
| `sstim-ex:patternFixedColor` | sstim-ex:StimulusPattern | exposure | fixed-color |  |
| `sstim-ex:patternMoving` | sstim-ex:StimulusPattern | exposure | moving |  |
| `sstim-ex:patternNoise` | sstim-ex:StimulusPattern | exposure | noise |  |
| `sstim-ex:patternPulsed` | sstim-ex:StimulusPattern | exposure | pulsed |  |
| `sstim-ex:patternRhythmic` | sstim-ex:StimulusPattern | exposure | rhythmic |  |
| `sstim-ex:patternStatic` | sstim-ex:StimulusPattern | exposure | static |  |
| `sstim-ex:patternStochastic` | sstim-ex:StimulusPattern | exposure | stochastic |  |
| `sstim-ex:patternTextured` | sstim-ex:StimulusPattern | exposure | textured |  |
| `sstim-ex:placementEarLeft` | sstim-ex:BodyPlacement | exposure | ear-left |  |
| `sstim-ex:placementEarRight` | sstim-ex:BodyPlacement | exposure | ear-right |  |
| `sstim-ex:placementEars` | sstim-ex:BodyPlacement | exposure | ears |  |
| `sstim-ex:placementEyeLeft` | sstim-ex:BodyPlacement | exposure | eye-left |  |
| `sstim-ex:placementEyeRight` | sstim-ex:BodyPlacement | exposure | eye-right |  |
| `sstim-ex:placementEyes` | sstim-ex:BodyPlacement | exposure | eyes |  |
| `sstim-ex:placementFeet` | sstim-ex:BodyPlacement | exposure | feet |  |
| `sstim-ex:placementHands` | sstim-ex:BodyPlacement | exposure | hands |  |
| `sstim-ex:placementJoints` | sstim-ex:BodyPlacement | exposure | joints |  |
| `sstim-ex:placementMouth` | sstim-ex:BodyPlacement | exposure | mouth |  |
| `sstim-ex:placementNearbyEnvironment` | sstim-ex:BodyPlacement | exposure | nearby-environment |  |
| `sstim-ex:placementNose` | sstim-ex:BodyPlacement | exposure | nose |  |
| `sstim-ex:placementOneEar` | sstim-ex:BodyPlacement | exposure | ear-one |  |
| `sstim-ex:placementTopOfHead` | sstim-ex:BodyPlacement | exposure | top-of-head |  |
| `sstim-ex:placementTorso` | sstim-ex:BodyPlacement | exposure | torso |  |
| `sstim-ex:placementWholeBody` | sstim-ex:BodyPlacement | exposure | whole-body |  |
| `sstim-ex:roleConcomitant` | sstim-ex:StimulusChannelRole | exposure | concomitant |  |
| `sstim-ex:roleControlOrSham` | sstim-ex:StimulusChannelRole | exposure | control-or-sham |  |
| `sstim-ex:roleFeedback` | sstim-ex:StimulusChannelRole | exposure | feedback |  |
| `sstim-ex:roleIntendedIntervention` | sstim-ex:StimulusChannelRole | exposure | intended-intervention |  |
| `sstim-ex:unknownToSSTIM` | sstim-ex:KnowledgeStatus | exposure | unknownToSSTIM |  |
| `sstim-ex:visualFieldBlack` | sstim-ex:VisualNoiseType | exposure | black-field |  |
| `sstim-ex:visualFieldStaticColor` | sstim-ex:VisualNoiseType | exposure | static-color-field |  |
| `sstim-ex:visualFieldWhite` | sstim-ex:VisualNoiseType | exposure | white-field |  |
| `sstim-ex:visualNoiseChromatic` | sstim-ex:VisualNoiseType | exposure | chromatic-noise |  |
| `sstim-ex:visualNoiseLuminance` | sstim-ex:VisualNoiseType | exposure | luminance-noise |  |
| `sstim-ex:visualNoiseMoving` | sstim-ex:VisualNoiseType | exposure | moving-visual-noise |  |
| `sstim-ex:visualNoisePixel` | sstim-ex:VisualNoiseType | exposure | pixel-noise |  |
| `sstim-v:actionChangedDelivery` | sstim:ExperienceResponseAction | vocab | action-changed-delivery |  |
| `sstim-v:actionDeclined` | sstim:ExperienceResponseAction | vocab | action-declined |  |
| `sstim-v:actionNone` | sstim:ExperienceResponseAction | vocab | action-none |  |
| `sstim-v:actionOther` | sstim:ExperienceResponseAction | vocab | action-other |  |
| `sstim-v:actionPausedSession` | sstim:ExperienceResponseAction | vocab | action-paused-session |  |
| `sstim-v:actionReducedIntensity` | sstim:ExperienceResponseAction | vocab | action-reduced-intensity |  |
| `sstim-v:actionStoppedSession` | sstim:ExperienceResponseAction | vocab | action-stopped-session |  |
| `sstim-v:actionUnknown` | sstim:ExperienceResponseAction | vocab | action-unknown |  |
| `sstim-v:allFrequencyBands` | sstim:FrequencyBandGroup | vocab | all |  |
| `sstim-v:allocationBetweenSubject` | sstim:ArmAllocation | vocab | between-subject |  |
| `sstim-v:allocationWithinSubject` | sstim:ArmAllocation | vocab | within-subject |  |
| `sstim-v:alpha` | sstim:FrequencyBand | vocab | alpha |  |
| `sstim-v:alpha10` | sstim:FrequencyBand | vocab | alpha-10 |  |
| `sstim-v:alphaOscillation` | sstim:NeuralOscillationType | vocab | alpha-oscillation |  |
| `sstim-v:applicabilityMixedModalities` | sstim:ModalityApplicability | vocab | mixed-modalities |  |
| `sstim-v:applicabilityNotApplicable` | sstim:ModalityApplicability | vocab | not-applicable-modality |  |
| `sstim-v:applicabilityUnknownModality` | sstim:ModalityApplicability | vocab | unknown-modality |  |
| `sstim-v:approachEnvironmentalReceptorFacing` | sstim:StimulationDeliveryApproach | vocab | approach-environmental-receptor-facing |  |
| `sstim-v:approachEpidural` | sstim:StimulationDeliveryApproach | vocab | approach-epidural |  |
| `sstim-v:approachExternal` | sstim:StimulationDeliveryApproach | vocab | approach-external |  |
| `sstim-v:approachImplanted` | sstim:StimulationDeliveryApproach | vocab | approach-implanted |  |
| `sstim-v:approachIntracranial` | sstim:StimulationDeliveryApproach | vocab | approach-intracranial |  |
| `sstim-v:approachIntrathecal` | sstim:StimulationDeliveryApproach | vocab | approach-intrathecal |  |
| `sstim-v:approachPercutaneous` | sstim:StimulationDeliveryApproach | vocab | approach-percutaneous |  |
| `sstim-v:approachSystemic` | sstim:StimulationDeliveryApproach | vocab | approach-systemic |  |
| `sstim-v:approachTargetedLocalInfusion` | sstim:StimulationDeliveryApproach | vocab | approach-targeted-local-infusion |  |
| `sstim-v:approachTranscranial` | sstim:StimulationDeliveryApproach | vocab | approach-transcranial |  |
| `sstim-v:approachTranscutaneous` | sstim:StimulationDeliveryApproach | vocab | approach-transcutaneous |  |
| `sstim-v:armActiveComparator` | sstim:StudyArmRole | vocab | active-comparator |  |
| `sstim-v:armExperimental` | sstim:StudyArmRole | vocab | experimental |  |
| `sstim-v:armNoStimulation` | sstim:StudyArmRole | vocab | no-stimulation |  |
| `sstim-v:armSham` | sstim:StudyArmRole | vocab | sham |  |
| `sstim-v:beta` | sstim:FrequencyBand | vocab | beta |  |
| `sstim-v:betaOscillation` | sstim:NeuralOscillationType | vocab | beta-oscillation |  |
| `sstim-v:cautionAdvancedUser` | sstim:CautionTag | vocab | advanced-use |  |
| `sstim-v:cautionDrivingUnsafe` | sstim:CautionTag | vocab | driving-unsafe |  |
| `sstim-v:cautionDrowsyUse` | sstim:CautionTag | vocab | drowsy-use |  |
| `sstim-v:cautionEmotionallySensitive` | sstim:CautionTag | vocab | emotionally-sensitive |  |
| `sstim-v:cautionEpilepsyRisk` | sstim:CautionTag | vocab | epilepsy-risk |  |
| `sstim-v:cautionFatigueSensitive` | sstim:CautionTag | vocab | fatigue-sensitive |  |
| `sstim-v:cautionHighIntensity` | sstim:CautionTag | vocab | high-intensity |  |
| `sstim-v:cautionNighttimeOnly` | sstim:CautionTag | vocab | nighttime-only |  |
| `sstim-v:cautionOverloadSensitive` | sstim:CautionTag | vocab | overload-sensitive |  |
| `sstim-v:cautionSeverityHigh` | sstim:CautionSeverity | vocab | high |  |
| `sstim-v:cautionSeverityInfo` | sstim:CautionSeverity | vocab | info |  |
| `sstim-v:cautionSeverityLow` | sstim:CautionSeverity | vocab | low |  |
| `sstim-v:cautionSeverityModerate` | sstim:CautionSeverity | vocab | moderate |  |
| `sstim-v:cautionStimulating` | sstim:CautionTag | vocab | stimulating |  |
| `sstim-v:cautionUltraSlowBreathing` | sstim:CautionTag | vocab | ultra-slow-breathing |  |
| `sstim-v:claimC0Descriptive` | sstim:PublicClaimLevel | vocab | C0 |  |
| `sstim-v:claimC1Experiential` | sstim:PublicClaimLevel | vocab | C1 |  |
| `sstim-v:claimC2Wellness` | sstim:PublicClaimLevel | vocab | C2 |  |
| `sstim-v:claimC3StructureFunction` | sstim:PublicClaimLevel | vocab | C3 |  |
| `sstim-v:claimC4Medical` | sstim:PublicClaimLevel | vocab | C4 |  |
| `sstim-v:claimC5Quantified` | sstim:PublicClaimLevel | vocab | C5 |  |
| `sstim-v:claimInconclusive` | sstim:ClaimDirection | vocab | inconclusive |  |
| `sstim-v:claimMixed` | sstim:ClaimDirection | vocab | mixed |  |
| `sstim-v:claimRefutes` | sstim:ClaimDirection | vocab | refutes |  |
| `sstim-v:claimSupports` | sstim:ClaimDirection | vocab | supports |  |
| `sstim-v:delta` | sstim:FrequencyBand | vocab | delta |  |
| `sstim-v:deltaOscillation` | sstim:NeuralOscillationType | vocab | delta-oscillation |  |
| `sstim-v:designCaseReport` | sstim:StudyDesign | vocab | case-report |  |
| `sstim-v:designControlledTrial` | sstim:StudyDesign | vocab | controlled-trial |  |
| `sstim-v:designMixedDesigns` | sstim:StudyDesign | vocab | mixed-designs |  |
| `sstim-v:designObservational` | sstim:StudyDesign | vocab | observational |  |
| `sstim-v:designPreclinicalExperiment` | sstim:StudyDesign | vocab | preclinical-experiment |  |
| `sstim-v:designRandomizedControlledTrial` | sstim:StudyDesign | vocab | rct |  |
| `sstim-v:designUnknownDesign` | sstim:StudyDesign | vocab | unknown-design |  |
| `sstim-v:effectDecrease` | sstim:EffectDirection | vocab | decrease |  |
| `sstim-v:effectIncrease` | sstim:EffectDirection | vocab | increase |  |
| `sstim-v:effectNoChange` | sstim:EffectDirection | vocab | no-change |  |
| `sstim-v:engagementActiveSelfRegulatory` | sstim:ParticipantEngagementMode | vocab | engagement-active-self-regulatory |  |
| `sstim-v:engagementGuidedFollowing` | sstim:ParticipantEngagementMode | vocab | engagement-guided-following |  |
| `sstim-v:engagementPassiveReceptive` | sstim:ParticipantEngagementMode | vocab | engagement-passive-receptive |  |
| `sstim-v:eventEngineFallback` | sstim:SessionEventType | vocab | engine-fallback |  |
| `sstim-v:eventObservationCollected` | sstim:SessionEventType | vocab | observation-collected |  |
| `sstim-v:eventParameterChanged` | sstim:SessionEventType | vocab | parameter-changed |  |
| `sstim-v:eventPlaybackPause` | sstim:SessionEventType | vocab | playback-pause |  |
| `sstim-v:eventPlaybackResume` | sstim:SessionEventType | vocab | playback-resume |  |
| `sstim-v:eventPlaybackStart` | sstim:SessionEventType | vocab | playback-start |  |
| `sstim-v:eventPlaybackStop` | sstim:SessionEventType | vocab | playback-stop |  |
| `sstim-v:eventSafetyLimitApplied` | sstim:SessionEventType | vocab | safety-limit-applied |  |
| `sstim-v:eventSessionComplete` | sstim:SessionEventType | vocab | session-complete |  |
| `sstim-v:eventSessionInterrupt` | sstim:SessionEventType | vocab | session-interrupt |  |
| `sstim-v:eventSessionOpen` | sstim:SessionEventType | vocab | session-open |  |
| `sstim-v:experienceAuditoryDiscomfort` | sstim:UnwantedExperienceCategory | vocab | auditory-discomfort |  |
| `sstim-v:experienceDizziness` | sstim:UnwantedExperienceCategory | vocab | dizziness |  |
| `sstim-v:experienceEyeStrain` | sstim:UnwantedExperienceCategory | vocab | eye-strain |  |
| `sstim-v:experienceHeadSensation` | sstim:UnwantedExperienceCategory | vocab | head-sensation |  |
| `sstim-v:experienceLowMood` | sstim:UnwantedExperienceCategory | vocab | low-mood |  |
| `sstim-v:experienceNausea` | sstim:UnwantedExperienceCategory | vocab | nausea |  |
| `sstim-v:experienceOther` | sstim:UnwantedExperienceCategory | vocab | other |  |
| `sstim-v:experienceRestlessness` | sstim:UnwantedExperienceCategory | vocab | restlessness |  |
| `sstim-v:experienceSleepDisruption` | sstim:UnwantedExperienceCategory | vocab | sleep-disruption |  |
| `sstim-v:experienceVisualDiscomfort` | sstim:UnwantedExperienceCategory | vocab | visual-discomfort |  |
| `sstim-v:formBoundedNullResult` | sstim:EvidencePropositionForm | vocab | bounded-null-result |  |
| `sstim-v:formBoundedRelation` | sstim:EvidencePropositionForm | vocab | bounded-relation |  |
| `sstim-v:formScopedSearchFinding` | sstim:EvidencePropositionForm | vocab | scoped-search-finding |  |
| `sstim-v:formUniversalAbsence` | sstim:EvidencePropositionForm | vocab | universal-absence |  |
| `sstim-v:gamma` | sstim:FrequencyBand | vocab | gamma |  |
| `sstim-v:gamma40` | sstim:FrequencyBand | vocab | gamma-40 |  |
| `sstim-v:gammaOscillation` | sstim:NeuralOscillationType | vocab | gamma-oscillation |  |
| `sstim-v:groupHeal` | sstim:PresetGroup | vocab | Heal | **deprecated** → `bsc-v:groupHeal` |
| `sstim-v:groupIndulge` | sstim:PresetGroup | vocab | Indulge | **deprecated** → `bsc-v:groupIndulge` |
| `sstim-v:groupPerform` | sstim:PresetGroup | vocab | Perform | **deprecated** → `bsc-v:groupPerform` |
| `sstim-v:groupSupport` | sstim:PresetGroup | vocab | Support | **deprecated** → `bsc-v:groupSupport` |
| `sstim-v:groupTranscend` | sstim:PresetGroup | vocab | Transcend | **deprecated** → `bsc-v:groupTranscend` |
| `sstim-v:highAlpha` | sstim:FrequencyBand | vocab | high-alpha |  |
| `sstim-v:highBeta` | sstim:FrequencyBand | vocab | high-beta |  |
| `sstim-v:highDelta` | sstim:FrequencyBand | vocab | high-delta |  |
| `sstim-v:highTheta` | sstim:FrequencyBand | vocab | high-theta |  |
| `sstim-v:independenceIndependent` | sstim:IndependenceDetermination | vocab | independent |  |
| `sstim-v:independenceNotIndependent` | sstim:IndependenceDetermination | vocab | not-independent |  |
| `sstim-v:independenceUndetermined` | sstim:IndependenceDetermination | vocab | undetermined |  |
| `sstim-v:lowAlpha` | sstim:FrequencyBand | vocab | low-alpha |  |
| `sstim-v:lowBeta` | sstim:FrequencyBand | vocab | low-beta |  |
| `sstim-v:lowDelta` | sstim:FrequencyBand | vocab | low-delta |  |
| `sstim-v:lowTheta` | sstim:FrequencyBand | vocab | low-theta |  |
| `sstim-v:measuredEcg` | sstim:MeasuredSignalKind | vocab | ecg |  |
| `sstim-v:measuredEeg` | sstim:MeasuredSignalKind | vocab | eeg |  |
| `sstim-v:measuredEmg` | sstim:MeasuredSignalKind | vocab | emg |  |
| `sstim-v:measuredMovement` | sstim:MeasuredSignalKind | vocab | movement |  |
| `sstim-v:measuredRespiration` | sstim:MeasuredSignalKind | vocab | respiration |  |
| `sstim-v:mechAttentional` | sstim:StimulationMechanism | vocab | ATTN |  |
| `sstim-v:mechAuditoryMotor` | sstim:StimulationMechanism | vocab | AUDMOT |  |
| `sstim-v:mechAutonomic` | sstim:StimulationMechanism | vocab | AUTONOMIC |  |
| `sstim-v:mechClosedLoopPhase` | sstim:StimulationMechanism | vocab | CLPHASE |  |
| `sstim-v:mechGamma40` | sstim:StimulationMechanism | vocab | GAMMA40NI |  |
| `sstim-v:mechMasking` | sstim:StimulationMechanism | vocab | MASK |  |
| `sstim-v:mechMechanoreceptive` | sstim:StimulationMechanism | vocab | MECHANO |  |
| `sstim-v:mechMultisensory` | sstim:StimulationMechanism | vocab | MULTISENS |  |
| `sstim-v:mechStochastic` | sstim:StimulationMechanism | vocab | SR |  |
| `sstim-v:mechThalamocortical` | sstim:StimulationMechanism | vocab | THALCORT |  |
| `sstim-v:mechUltrasonic` | sstim:StimulationMechanism | vocab | USND |  |
| `sstim-v:mechanismAmplitudeModulation` | sstim:RenderingMechanism | vocab | amplitude-modulation |  |
| `sstim-v:mechanismBinauralBeat` | sstim:RenderingMechanism | vocab | binaural-beat |  |
| `sstim-v:mechanismDirectPresentation` | sstim:RenderingMechanism | vocab | direct-presentation |  |
| `sstim-v:mechanismFrequencyModulation` | sstim:RenderingMechanism | vocab | frequency-modulation |  |
| `sstim-v:mechanismMonauralBeat` | sstim:RenderingMechanism | vocab | monaural-beat |  |
| `sstim-v:midBeta` | sstim:FrequencyBand | vocab | mid-beta |  |
| `sstim-v:modalityAUD` | sstim:EvidenceModalityTag | vocab | AUD | **deprecated**, no replacement |
| `sstim-v:modalityAV` | sstim:EvidenceModalityTag | vocab | AV | **deprecated**, no replacement |
| `sstim-v:modalityAuditory` | sstim:SensoryModality | vocab | auditory |  |
| `sstim-v:modalityBREATH` | sstim:EvidenceModalityTag | vocab | BREATH | **deprecated**, no replacement |
| `sstim-v:modalityGENERAL` | sstim:EvidenceModalityTag | vocab | GENERAL | **deprecated**, no replacement |
| `sstim-v:modalityInteroceptive` | sstim:SensoryModality | vocab | interoceptive |  |
| `sstim-v:modalityMULTISENSORY` | sstim:EvidenceModalityTag | vocab | MULTISENSORY | **deprecated**, no replacement |
| `sstim-v:modalityOlfactory` | sstim:SensoryModality | vocab | olfactory |  |
| `sstim-v:modalityPRECLINICAL` | sstim:EvidenceModalityTag | vocab | PRECLINICAL | **deprecated**, no replacement |
| `sstim-v:modalityREVIEW` | sstim:EvidenceModalityTag | vocab | REVIEW | **deprecated**, no replacement |
| `sstim-v:modalitySomatosensory` | sstim:SensoryModality | vocab | somatosensory |  |
| `sstim-v:modalityTACTILE` | sstim:EvidenceModalityTag | vocab | TACTILE | **deprecated**, no replacement |
| `sstim-v:modalityVIS` | sstim:EvidenceModalityTag | vocab | VIS | **deprecated**, no replacement |
| `sstim-v:modalityVestibular` | sstim:SensoryModality | vocab | vestibular |  |
| `sstim-v:modalityVisual` | sstim:SensoryModality | vocab | visual |  |
| `sstim-v:modelComputational` | sstim:StudyModel | vocab | computational |  |
| `sstim-v:modelHuman` | sstim:StudyModel | vocab | human |  |
| `sstim-v:modelInVitro` | sstim:StudyModel | vocab | in-vitro |  |
| `sstim-v:modelMixedModels` | sstim:StudyModel | vocab | mixed-models |  |
| `sstim-v:modelPreclinicalAnimal` | sstim:StudyModel | vocab | preclinical-animal |  |
| `sstim-v:modelUnknownModel` | sstim:StudyModel | vocab | unknown-model |  |
| `sstim-v:noConflictDeclared` | sstim:ConflictDisclosure | vocab | no-conflict-declared |  |
| `sstim-v:onsetBeforeSession` | sstim:ExperienceOnsetPhase | vocab | onset-before |  |
| `sstim-v:onsetDuringSession` | sstim:ExperienceOnsetPhase | vocab | onset-during |  |
| `sstim-v:onsetImmediatelyAfter` | sstim:ExperienceOnsetPhase | vocab | onset-immediately-after |  |
| `sstim-v:onsetLaterSameDay` | sstim:ExperienceOnsetPhase | vocab | onset-later-same-day |  |
| `sstim-v:onsetNextDay` | sstim:ExperienceOnsetPhase | vocab | onset-next-day |  |
| `sstim-v:onsetUnknown` | sstim:ExperienceOnsetPhase | vocab | onset-unknown |  |
| `sstim-v:paramAmplitude` | sstim:RenderableParameter | vocab | amplitude |  |
| `sstim-v:paramCarrierFrequency` | sstim:StimulationParameterKind | vocab | carrier-frequency |  |
| `sstim-v:paramDutyCycle` | sstim:StimulationParameterKind | vocab | duty-cycle |  |
| `sstim-v:paramFrequency` | sstim:RenderableParameter | vocab | frequency |  |
| `sstim-v:paramLevel` | sstim:StimulationParameterKind | vocab | level |  |
| `sstim-v:paramLuminance` | sstim:RenderableParameter | vocab | luminance |  |
| `sstim-v:paramModulationFrequency` | sstim:StimulationParameterKind | vocab | modulation-frequency |  |
| `sstim-v:paramPhaseOffset` | sstim:StimulationParameterKind | vocab | phase-offset |  |
| `sstim-v:paramSize` | sstim:RenderableParameter | vocab | size |  |
| `sstim-v:paramSpatialPosition` | sstim:RenderableParameter | vocab | spatial-position |  |
| `sstim-v:paramVibrationIntensity` | sstim:RenderableParameter | vocab | vibration-intensity |  |
| `sstim-v:permIdentity` | sstim:PermutationFunction | vocab | 4 | **deprecated** → `bsc-v:permIdentity` |
| `sstim-v:permReverse` | sstim:PermutationFunction | vocab | 3 | **deprecated** → `bsc-v:permReverse` |
| `sstim-v:permRotateBackward` | sstim:PermutationFunction | vocab | 2 | **deprecated** → `bsc-v:permRotateBackward` |
| `sstim-v:permRotateForward` | sstim:PermutationFunction | vocab | 1 | **deprecated** → `bsc-v:permRotateForward` |
| `sstim-v:permShuffle` | sstim:PermutationFunction | vocab | 0 | **deprecated** → `bsc-v:permShuffle` |
| `sstim-v:persistenceOngoing` | sstim:ExperiencePersistence | vocab | ongoing |  |
| `sstim-v:persistenceResolvedDuringSession` | sstim:ExperiencePersistence | vocab | resolved-during-session |  |
| `sstim-v:persistenceResolvedLater` | sstim:ExperiencePersistence | vocab | resolved-later |  |
| `sstim-v:persistenceResolvedSameDay` | sstim:ExperiencePersistence | vocab | resolved-same-day |  |
| `sstim-v:persistenceUnknown` | sstim:ExperiencePersistence | vocab | persistence-unknown |  |
| `sstim-v:phaseDownState` | sstim:OscillationPhaseTarget | vocab | down-state |  |
| `sstim-v:phasePeak` | sstim:OscillationPhaseTarget | vocab | peak |  |
| `sstim-v:phaseTrough` | sstim:OscillationPhaseTarget | vocab | trough |  |
| `sstim-v:phaseUpState` | sstim:OscillationPhaseTarget | vocab | up-state |  |
| `sstim-v:phenomenonAcousticStartleReflex` | sstim:NeuralPhenomenon | vocab | phenomenon-acoustic-startle-reflex |  |
| `sstim-v:phenomenonAuditorySteadyStateResponse` | sstim:NeuralPhenomenon | vocab | phenomenon-auditory-steady-state-response |  |
| `sstim-v:phenomenonAutonomicNeuralRegulation` | sstim:NeuralPhenomenon | vocab | phenomenon-autonomic-neural-regulation |  |
| `sstim-v:phenomenonConnectivityOrPlasticity` | sstim:NeuralPhenomenon | vocab | phenomenon-connectivity-or-plasticity |  |
| `sstim-v:phenomenonEvokedResponse` | sstim:NeuralPhenomenon | vocab | phenomenon-evoked-response |  |
| `sstim-v:phenomenonExcitabilityOrFiring` | sstim:NeuralPhenomenon | vocab | phenomenon-excitability-or-firing |  |
| `sstim-v:phenomenonFrequencyFollowingResponse` | sstim:NeuralPhenomenon | vocab | phenomenon-frequency-following-response |  |
| `sstim-v:phenomenonNeurochemicalSignaling` | sstim:NeuralPhenomenon | vocab | phenomenon-neurochemical-signaling |  |
| `sstim-v:phenomenonOscillatoryDynamics` | sstim:NeuralPhenomenon | vocab | phenomenon-oscillatory-dynamics |  |
| `sstim-v:phenomenonReflexResponse` | sstim:NeuralPhenomenon | vocab | phenomenon-reflex-response |  |
| `sstim-v:phenomenonSomatosensorySteadyStateResponse` | sstim:NeuralPhenomenon | vocab | phenomenon-somatosensory-steady-state-response |  |
| `sstim-v:phenomenonSynapticTransmission` | sstim:NeuralPhenomenon | vocab | phenomenon-synaptic-transmission |  |
| `sstim-v:phenomenonTemporalCoordination` | sstim:NeuralPhenomenon | vocab | phenomenon-temporal-coordination |  |
| `sstim-v:phenomenonVisualSteadyStateResponse` | sstim:NeuralPhenomenon | vocab | phenomenon-visual-steady-state-response |  |
| `sstim-v:presencePerceptual` | sstim:RenderingPresence | vocab | perceptual |  |
| `sstim-v:presencePhysical` | sstim:RenderingPresence | vocab | physical |  |
| `sstim-v:quantityCurrentDensity` | sstim:QuantityKind | vocab | current-density |  |
| `sstim-v:quantityElectricCurrent` | sstim:QuantityKind | vocab | electric-current |  |
| `sstim-v:quantityElectricFieldStrength` | sstim:QuantityKind | vocab | electric-field-strength |  |
| `sstim-v:quantityHearingLevel` | sstim:QuantityKind | vocab | hearing-level |  |
| `sstim-v:quantityIlluminance` | sstim:QuantityKind | vocab | illuminance |  |
| `sstim-v:quantityIrradiance` | sstim:QuantityKind | vocab | irradiance |  |
| `sstim-v:quantityLevelAboveComponent` | sstim:QuantityKind | vocab | level-above-component |  |
| `sstim-v:quantityLevelAboveReference` | sstim:QuantityKind | vocab | level-above-reference |  |
| `sstim-v:quantityLoudnessLevel` | sstim:QuantityKind | vocab | loudness-level |  |
| `sstim-v:quantityLuminance` | sstim:QuantityKind | vocab | luminance |  |
| `sstim-v:quantityLuminousFlux` | sstim:QuantityKind | vocab | luminous-flux |  |
| `sstim-v:quantityMelanopicEdi` | sstim:QuantityKind | vocab | melanopic-edi |  |
| `sstim-v:quantityPower` | sstim:QuantityKind | vocab | power |  |
| `sstim-v:quantityRatioToReference` | sstim:QuantityKind | vocab | ratio-to-reference |  |
| `sstim-v:quantityRelativeOutputLevel` | sstim:QuantityKind | vocab | relative-output-level |  |
| `sstim-v:quantitySoundPressureLevel` | sstim:QuantityKind | vocab | sound-pressure-level |  |
| `sstim-v:quantityTemperature` | sstim:QuantityKind | vocab | temperature |  |
| `sstim-v:quantityTempo` | sstim:QuantityKind | vocab | tempo |  |
| `sstim-v:quantityVibrationAcceleration` | sstim:QuantityKind | vocab | vibration-acceleration |  |
| `sstim-v:quantityVibrationDisplacement` | sstim:QuantityKind | vocab | vibration-displacement |  |
| `sstim-v:referenceBaselineCadence` | sstim:ParticipantReference | vocab | baseline-cadence |  |
| `sstim-v:referenceComfortableLevel` | sstim:ParticipantReference | vocab | most-comfortable-level |  |
| `sstim-v:referenceDetectionThreshold` | sstim:ParticipantReference | vocab | detection-threshold |  |
| `sstim-v:referenceHearingThreshold` | sstim:ParticipantReference | vocab | hearing-threshold |  |
| `sstim-v:referenceIndividualAlphaFrequency` | sstim:ParticipantReference | vocab | individual-alpha-frequency |  |
| `sstim-v:referencePainThreshold` | sstim:ParticipantReference | vocab | pain-threshold |  |
| `sstim-v:referenceRestingMotorThreshold` | sstim:ParticipantReference | vocab | resting-motor-threshold |  |
| `sstim-v:referenceTroughToPeakInterval` | sstim:ParticipantReference | vocab | trough-to-peak-interval |  |
| `sstim-v:relatednessDeclined` | sstim:PerceivedRelatedness | vocab | relatedness-declined |  |
| `sstim-v:relatednessPossiblyRelated` | sstim:PerceivedRelatedness | vocab | relatedness-possibly-related |  |
| `sstim-v:relatednessRelated` | sstim:PerceivedRelatedness | vocab | relatedness-related |  |
| `sstim-v:relatednessUnknown` | sstim:PerceivedRelatedness | vocab | relatedness-unknown |  |
| `sstim-v:relatednessUnrelated` | sstim:PerceivedRelatedness | vocab | relatedness-unrelated |  |
| `sstim-v:reportDuringSession` | sstim:SelfReportPhase | vocab | during |  |
| `sstim-v:reportFollowUp` | sstim:SelfReportPhase | vocab | follow-up |  |
| `sstim-v:reportImmediatePost` | sstim:SelfReportPhase | vocab | post |  |
| `sstim-v:reportPreSession` | sstim:SelfReportPhase | vocab | pre |  |
| `sstim-v:reproEquivalentPresentation` | sstim:ReproducibilityLevel | vocab | equivalent-presentation |  |
| `sstim-v:reproEquivalentSignal` | sstim:ReproducibilityLevel | vocab | equivalent-signal |  |
| `sstim-v:reproIdenticalRendering` | sstim:ReproducibilityLevel | vocab | identical-rendering |  |
| `sstim-v:resolutionImproved` | sstim:ExperienceResolution | vocab | resolution-improved |  |
| `sstim-v:resolutionResolved` | sstim:ExperienceResolution | vocab | resolution-resolved |  |
| `sstim-v:resolutionUnchanged` | sstim:ExperienceResolution | vocab | resolution-unchanged |  |
| `sstim-v:resolutionUnknown` | sstim:ExperienceResolution | vocab | resolution-unknown |  |
| `sstim-v:resolutionWorsened` | sstim:ExperienceResolution | vocab | resolution-worsened |  |
| `sstim-v:responseDeclined` | sstim:ResponseState | vocab | declined |  |
| `sstim-v:responseNoneReported` | sstim:ResponseState | vocab | none-reported |  |
| `sstim-v:responseNotApplicable` | sstim:ResponseState | vocab | not-applicable |  |
| `sstim-v:responseNotAsked` | sstim:ResponseState | vocab | not-asked |  |
| `sstim-v:responseSupplied` | sstim:ResponseState | vocab | supplied |  |
| `sstim-v:responseUnknown` | sstim:ResponseState | vocab | unknown |  |
| `sstim-v:reviewConfirm` | sstim:ReviewDecisionValue | vocab | confirm |  |
| `sstim-v:reviewNeedsUpdate` | sstim:ReviewStatus | vocab | needs-update |  |
| `sstim-v:reviewProvisional` | sstim:ReviewStatus | vocab | provisional |  |
| `sstim-v:reviewReject` | sstim:ReviewDecisionValue | vocab | reject |  |
| `sstim-v:reviewRequestRevision` | sstim:ReviewDecisionValue | vocab | request-revision |  |
| `sstim-v:reviewReviewed` | sstim:ReviewStatus | vocab | reviewed |  |
| `sstim-v:reviewerExternal` | sstim:ReviewerRelationship | vocab | external |  |
| `sstim-v:reviewerSameOrganization` | sstim:ReviewerRelationship | vocab | same-organization |  |
| `sstim-v:reviewerSelf` | sstim:ReviewerRelationship | vocab | self |  |
| `sstim-v:reviewerUnknownRelationship` | sstim:ReviewerRelationship | vocab | unknown-relationship |  |
| `sstim-v:roleFocus` | sstim:ObservationRole | vocab | focus |  |
| `sstim-v:roleGoalAchieved` | sstim:ObservationRole | vocab | goal-achieved |  |
| `sstim-v:rolePerceivedHelpfulness` | sstim:ObservationRole | vocab | perceived-helpfulness |  |
| `sstim-v:rolePrimaryAffect` | sstim:ObservationRole | vocab | primary-affect |  |
| `sstim-v:roleSleepiness` | sstim:ObservationRole | vocab | sleepiness |  |
| `sstim-v:roleStatedGoal` | sstim:ObservationRole | vocab | stated-goal |  |
| `sstim-v:roleSubjectiveQuality` | sstim:ObservationRole | vocab | subjective-quality |  |
| `sstim-v:roleUnwantedExperienceReport` | sstim:ObservationRole | vocab | unwanted-experience-report |  |
| `sstim-v:routeBiochemicalPharmacologicalNeuralInteraction` | sstim:SensoryTransductionBypassingAccessRoute | vocab | route-biochemical-pharmacological-neural-interaction |  |
| `sstim-v:routeBypassesCanonicalSensoryTransduction` | sstim:SensoryTransductionBypassingAccessRoute | vocab | route-bypasses-canonical-sensory-transduction |  |
| `sstim-v:routeCanonicalSensoryTransductionAfferent` | sstim:CanonicalSensoryTransductionAccessRoute | vocab | route-canonical-sensory-transduction-afferent |  |
| `sstim-v:routeIndirectNonSensoryPhysiologicalMediation` | sstim:SensoryTransductionBypassingAccessRoute | vocab | route-indirect-non-sensory-physiological-mediation |  |
| `sstim-v:routePhysicalNeuralInteraction` | sstim:SensoryTransductionBypassingAccessRoute | vocab | route-physical-neural-interaction |  |
| `sstim-v:scopeNotApplicable` | sstim:ScopeMarker | vocab | scope-not-applicable |  |
| `sstim-v:scopeNotReported` | sstim:ScopeMarker | vocab | scope-not-reported |  |
| `sstim-v:scopeUnknown` | sstim:ScopeMarker | vocab | scope-unknown |  |
| `sstim-v:segmentBaseline` | sstim:SegmentRole | vocab | baseline |  |
| `sstim-v:segmentCue` | sstim:SegmentRole | vocab | cue |  |
| `sstim-v:segmentRest` | sstim:SegmentRole | vocab | rest |  |
| `sstim-v:segmentStimulation` | sstim:SegmentRole | vocab | stimulation |  |
| `sstim-v:severityDeclined` | sstim:ReportedSeverity | vocab | severity-declined |  |
| `sstim-v:severityMild` | sstim:ReportedSeverity | vocab | mild |  |
| `sstim-v:severityModerate` | sstim:ReportedSeverity | vocab | moderate |  |
| `sstim-v:severitySevere` | sstim:ReportedSeverity | vocab | severe |  |
| `sstim-v:severityUnknown` | sstim:ReportedSeverity | vocab | severity-unknown |  |
| `sstim-v:shapeEnvelope` | sstim:SignalShape | vocab | envelope |  |
| `sstim-v:shapeNoise` | sstim:SignalShape | vocab | noise |  |
| `sstim-v:shapeSampled` | sstim:SignalShape | vocab | sampled |  |
| `sstim-v:shapeSawtooth` | sstim:SignalShape | vocab | sawtooth |  |
| `sstim-v:shapeSine` | sstim:SignalShape | vocab | sine |  |
| `sstim-v:shapeSquare` | sstim:SignalShape | vocab | square |  |
| `sstim-v:shapeTriangle` | sstim:SignalShape | vocab | triangle |  |
| `sstim-v:sleepN1` | sstim:SleepStage | vocab | n1 |  |
| `sstim-v:sleepN2` | sstim:SleepStage | vocab | n2 |  |
| `sstim-v:sleepN3` | sstim:SleepStage | vocab | n3 |  |
| `sstim-v:sleepRem` | sstim:SleepStage | vocab | rem |  |
| `sstim-v:sleepSpindle` | sstim:NeuralOscillationType | vocab | sleep-spindle |  |
| `sstim-v:sleepWake` | sstim:SleepStage | vocab | wake |  |
| `sstim-v:slowOscillation` | sstim:NeuralOscillationType | vocab | slow-oscillation |  |
| `sstim-v:smr` | sstim:FrequencyBand | vocab | smr |  |
| `sstim-v:smrOscillation` | sstim:NeuralOscillationType | vocab | smr-oscillation |  |
| `sstim-v:stageAtSubject` | sstim:DeliveryStage | vocab | at-subject |  |
| `sstim-v:stageAtTarget` | sstim:DeliveryStage | vocab | at-target |  |
| `sstim-v:stageConfigured` | sstim:DeliveryStage | vocab | configured |  |
| `sstim-v:stageEmitted` | sstim:DeliveryStage | vocab | emitted |  |
| `sstim-v:stagePerceived` | sstim:DeliveryStage | vocab | perceived |  |
| `sstim-v:stageSubjectRelative` | sstim:DeliveryStage | vocab | subject-relative |  |
| `sstim-v:stageUnstated` | sstim:DeliveryStage | vocab | unstated |  |
| `sstim-v:synthesisLiteratureReview` | sstim:EvidenceSynthesisType | vocab | literature-review |  |
| `sstim-v:synthesisMetaAnalysis` | sstim:EvidenceSynthesisType | vocab | meta-analysis |  |
| `sstim-v:synthesisNarrativeReview` | sstim:EvidenceSynthesisType | vocab | narrative-review |  |
| `sstim-v:synthesisPrimaryStudy` | sstim:EvidenceSynthesisType | vocab | primary-study |  |
| `sstim-v:synthesisSystematicReview` | sstim:EvidenceSynthesisType | vocab | systematic-review |  |
| `sstim-v:synthesisTutorial` | sstim:EvidenceSynthesisType | vocab | tutorial |  |
| `sstim-v:systemAuditory` | sstim:NeuralSystem | vocab | system-auditory |  |
| `sstim-v:systemAutonomic` | sstim:NeuralSystem | vocab | system-autonomic |  |
| `sstim-v:systemGustatory` | sstim:NeuralSystem | vocab | system-gustatory |  |
| `sstim-v:systemInteroceptive` | sstim:NeuralSystem | vocab | system-interoceptive |  |
| `sstim-v:systemMotor` | sstim:NeuralSystem | vocab | system-motor |  |
| `sstim-v:systemOlfactory` | sstim:NeuralSystem | vocab | system-olfactory |  |
| `sstim-v:systemProprioceptive` | sstim:NeuralSystem | vocab | system-proprioceptive |  |
| `sstim-v:systemSensory` | sstim:NeuralSystem | vocab | system-sensory |  |
| `sstim-v:systemSomatosensory` | sstim:NeuralSystem | vocab | system-somatosensory |  |
| `sstim-v:systemVestibular` | sstim:NeuralSystem | vocab | system-vestibular |  |
| `sstim-v:systemVisual` | sstim:NeuralSystem | vocab | system-visual |  |
| `sstim-v:targetBrain` | sstim:NeuralTargetSite | vocab | target-brain |  |
| `sstim-v:targetCentralNervousSystem` | sstim:NeuralTargetSite | vocab | target-central-nervous-system |  |
| `sstim-v:targetCortex` | sstim:NeuralTargetSite | vocab | target-cortex |  |
| `sstim-v:targetCranialNerve` | sstim:NeuralTargetSite | vocab | target-cranial-nerve |  |
| `sstim-v:targetDeepBrainStructure` | sstim:NeuralTargetSite | vocab | target-deep-brain-structure |  |
| `sstim-v:targetPeripheralNerve` | sstim:NeuralTargetSite | vocab | target-peripheral-nerve |  |
| `sstim-v:targetPeripheralNervousSystem` | sstim:NeuralTargetSite | vocab | target-peripheral-nervous-system |  |
| `sstim-v:targetSpinalCord` | sstim:NeuralTargetSite | vocab | target-spinal-cord |  |
| `sstim-v:techASMR` | sstim:NonEntrainmentTechnique | vocab | asmr |  |
| `sstim-v:techAcousticStartle` | sstim:NonEntrainmentTechnique | vocab | acoustic-startle |  |
| `sstim-v:techAmplitudeModulation` | sstim:EntrainmentBasedTechnique | vocab | amplitude-modulation |  |
| `sstim-v:techAudioTactile` | sstim:EntrainmentBasedTechnique | vocab | audio-tactile |  |
| `sstim-v:techAudiovisualEntrainment` | sstim:EntrainmentBasedTechnique | vocab | audiovisual-entrainment |  |
| `sstim-v:techAuditoryIllusion` | sstim:NonEntrainmentTechnique | vocab | auditory-illusion |  |
| `sstim-v:techBinauralBeats` | sstim:EntrainmentBasedTechnique | vocab | binaural-beats |  |
| `sstim-v:techBiofeedback` | sstim:NeuromodulationTechnique | vocab | biofeedback |  |
| `sstim-v:techBroadbandNoise` | sstim:NonEntrainmentTechnique | vocab | broadband-noise |  |
| `sstim-v:techClickTrain` | sstim:EntrainmentBasedTechnique | vocab | click-train |  |
| `sstim-v:techClosedLoopAuditory` | sstim:EntrainmentBasedTechnique | vocab | closed-loop-auditory |  |
| `sstim-v:techColorFieldStimulation` | sstim:NonEntrainmentTechnique | vocab | color-field |  |
| `sstim-v:techDBS` | sstim:NeuromodulationTechnique, sstim:NeurostimulationTechnique | vocab | dbs |  |
| `sstim-v:techElectroconvulsiveTherapy` | sstim:NeuromodulationTechnique, sstim:NeurostimulationTechnique | vocab | electroconvulsive-therapy |  |
| `sstim-v:techFractalRhythm` | sstim:NonEntrainmentTechnique | vocab | fractal-rhythm |  |
| `sstim-v:techFrequencyModulation` | sstim:SensoryStimulationTechnique | vocab | frequency-modulation |  |
| `sstim-v:techGamma40Auditory` | sstim:EntrainmentBasedTechnique, sstim:NeuromodulationTechnique, sstim:NeurostimulationTechnique, sstim:SensoryNeurostimulationTechnique, sstim:SensoryRouteNeuromodulationTechnique | vocab | gamma-40-auditory |  |
| `sstim-v:techIntrathecalNeuromodulatoryAgentDelivery` | sstim:NeuromodulationTechnique | vocab | intrathecal-neuromodulatory-agent-delivery |  |
| `sstim-v:techIsochronicTones` | sstim:EntrainmentBasedTechnique | vocab | isochronic-tones |  |
| `sstim-v:techMonauralBeats` | sstim:EntrainmentBasedTechnique | vocab | monaural-beats |  |
| `sstim-v:techMusicStructural` | sstim:EntrainmentBasedTechnique | vocab | music-structural |  |
| `sstim-v:techNeurofeedback` | sstim:NeuromodulationTechnique | vocab | neurofeedback |  |
| `sstim-v:techNotchedSound` | sstim:NonEntrainmentTechnique | vocab | notched-sound |  |
| `sstim-v:techPhoticDriving` | sstim:EntrainmentBasedTechnique | vocab | photic-driving |  |
| `sstim-v:techReferencePitchRetuning` | sstim:NonEntrainmentTechnique | vocab | reference-pitch-retuning |  |
| `sstim-v:techRepetitiveTMS` | sstim:NeuromodulationTechnique, sstim:NeurostimulationTechnique | vocab | repetitive-tms |  |
| `sstim-v:techRhythmicAuditoryCueing` | sstim:EntrainmentBasedTechnique | vocab | rhythmic-auditory-cueing |  |
| `sstim-v:techRoughness` | sstim:NonEntrainmentTechnique | vocab | roughness |  |
| `sstim-v:techSolfeggioTuning` | sstim:NonEntrainmentTechnique | vocab | solfeggio-tuning |  |
| `sstim-v:techSonification` | sstim:NonEntrainmentTechnique | vocab | sonification |  |
| `sstim-v:techSpatialAuditory` | sstim:NonEntrainmentTechnique | vocab | spatial-auditory |  |
| `sstim-v:techSubliminalAudio` | sstim:NonEntrainmentTechnique | vocab | subliminal-audio |  |
| `sstim-v:techTACS` | sstim:NeuromodulationTechnique, sstim:NeurostimulationTechnique | vocab | tacs |  |
| `sstim-v:techTDCS` | sstim:NeuromodulationTechnique, sstim:NeurostimulationTechnique | vocab | tdcs |  |
| `sstim-v:techUltrasoundNeuromod` | sstim:NeuromodulationTechnique, sstim:NeurostimulationTechnique | vocab | ultrasound-neuromodulation |  |
| `sstim-v:techVagusNerveStimulation` | sstim:NeuromodulationTechnique, sstim:NeurostimulationTechnique | vocab | vagus-nerve-stimulation |  |
| `sstim-v:techVibroacoustic` | sstim:NonEntrainmentTechnique | vocab | vibroacoustic |  |
| `sstim-v:techVibrotactileEntrainment` | sstim:EntrainmentBasedTechnique | vocab | vibrotactile-entrainment |  |
| `sstim-v:techVoiceMantra` | sstim:NonEntrainmentTechnique | vocab | voice-mantra |  |
| `sstim-v:temporalAdaptive` | sstim:StimulusTemporalStructure | vocab | adaptive |  |
| `sstim-v:temporalAperiodic` | sstim:StimulusTemporalStructure | vocab | aperiodic |  |
| `sstim-v:temporalBolus` | sstim:StimulusTemporalStructure | vocab | temporal-bolus |  |
| `sstim-v:temporalContinuousInfusion` | sstim:StimulusTemporalStructure | vocab | temporal-continuous-infusion |  |
| `sstim-v:temporalContinuousTonic` | sstim:StimulusTemporalStructure | vocab | temporal-continuous-tonic |  |
| `sstim-v:temporalIntermittentScheduled` | sstim:StimulusTemporalStructure | vocab | temporal-intermittent-scheduled |  |
| `sstim-v:temporalPeriodic` | sstim:StimulusTemporalStructure | vocab | periodic |  |
| `sstim-v:temporalPulseTrainOrBurst` | sstim:StimulusTemporalStructure | vocab | temporal-pulse-train-or-burst |  |
| `sstim-v:temporalQuasiPeriodic` | sstim:StimulusTemporalStructure | vocab | quasi-periodic |  |
| `sstim-v:temporalSingleEvent` | sstim:StimulusTemporalStructure | vocab | temporal-single-event |  |
| `sstim-v:theta` | sstim:FrequencyBand | vocab | theta |  |
| `sstim-v:thetaOscillation` | sstim:NeuralOscillationType | vocab | theta-oscillation |  |
| `sstim-v:tierAnecdotal` | sstim:EvidenceTierValue | vocab | anecdotal |  |
| `sstim-v:tierEstablished` | sstim:EvidenceTierValue | vocab | established |  |
| `sstim-v:tierModerate` | sstim:EvidenceTierValue | vocab | moderate |  |
| `sstim-v:tierPreliminary` | sstim:EvidenceTierValue | vocab | preliminary |  |
| `sstim-v:tierSpeculative` | sstim:EvidenceTierValue | vocab | speculative |  |
| `sstim-v:tierStrong` | sstim:EvidenceTierValue | vocab | strong |  |
| `sstim-v:timingAudioHardwareClock` | sstim:TimingAuthority | vocab | audio-hardware |  |
| `sstim-v:timingMonotonicSubstitute` | sstim:TimingAuthority | vocab | monotonic-substitute |  |
| `sstim-v:unitBeatsPerMinute` | sstim:MeasurementUnit | vocab | beats-per-minute |  |
| `sstim-v:unitCandelaPerSquareMetre` | sstim:MeasurementUnit | vocab | cd/m2 |  |
| `sstim-v:unitDay` | sstim:MeasurementUnit | vocab | day |  |
| `sstim-v:unitDecibel` | sstim:MeasurementUnit | vocab | dB |  |
| `sstim-v:unitDegreeCelsius` | sstim:MeasurementUnit | vocab | degC |  |
| `sstim-v:unitLumen` | sstim:MeasurementUnit | vocab | lm |  |
| `sstim-v:unitLux` | sstim:MeasurementUnit | vocab | lx |  |
| `sstim-v:unitMetrePerSecondSquared` | sstim:MeasurementUnit | vocab | m/s2 |  |
| `sstim-v:unitMicrometre` | sstim:MeasurementUnit | vocab | um |  |
| `sstim-v:unitMicrovolt` | sstim:MeasurementUnit | vocab | uV |  |
| `sstim-v:unitMilliampere` | sstim:MeasurementUnit | vocab | mA |  |
| `sstim-v:unitMilliamperePerSquareCentimetre` | sstim:MeasurementUnit | vocab | mA/cm2 |  |
| `sstim-v:unitMonth` | sstim:MeasurementUnit | vocab | month |  |
| `sstim-v:unitPercent` | sstim:MeasurementUnit | vocab | percent |  |
| `sstim-v:unitPhon` | sstim:MeasurementUnit | vocab | phon |  |
| `sstim-v:unitRatio` | sstim:MeasurementUnit | vocab | ratio |  |
| `sstim-v:unitVoltPerMetre` | sstim:MeasurementUnit | vocab | V/m |  |
| `sstim-v:unitWatt` | sstim:MeasurementUnit | vocab | W |  |
| `sstim-v:unitWattPerSquareMetre` | sstim:MeasurementUnit | vocab | W/m2 |  |
| `sstim-v:unitWeek` | sstim:MeasurementUnit | vocab | week |  |
| `sstim-v:valueMeasured` | sstim:ValueBasis | vocab | measured |  |
| `sstim-v:valueModelled` | sstim:ValueBasis | vocab | modelled |  |
| `sstim-v:valueReported` | sstim:ValueBasis | vocab | reported |  |
| `sstim-v:valueSpecified` | sstim:ValueBasis | vocab | specified |  |
| `sstim-v:voiceBinaural` | sstim:VoiceType | vocab | Binaural | **deprecated** → `bsc-v:voiceBinaural` |
| `sstim-v:voiceMartigli` | sstim:VoiceType | vocab | Martigli | **deprecated** → `bsc-v:voiceMartigli` |
| `sstim-v:voiceMartigliBinaural` | sstim:VoiceType | vocab | Martigli-Binaural | **deprecated** → `bsc-v:voiceMartigliBinaural` |
| `sstim-v:voiceSymmetry` | sstim:VoiceType | vocab | Symmetry | **deprecated** → `bsc-v:voiceSymmetry` |
