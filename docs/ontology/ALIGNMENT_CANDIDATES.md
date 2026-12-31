# External alignment candidates, tranche 1

**Status:** tranche 1 reviewed and **applied 2026-09-05**, on the maintainer's
instruction in that session. This document stays as the evidence behind each row
and as the record of what was deliberately not mapped.

Three decisions were taken when it was applied, and they are recorded here rather
than only in the Turtle. Neural systems and target sites are `closeMatch`
throughout and no row there is `exactMatch`, for the ADR 0021 reason in section
4.3. `sstim-v:targetCortex` was **not** mapped, because the rejection in section
4.4 is a definition question and not a mapping one. `wd:Q1073` brain was added to
`targetBrain` after the fact: it did not surface in the label search, whose exact
matches for "Brain" were a journal, a family name, a French commune and a rapper.

`static/ontology/sstim-alignments.ttl` is protected under
[ADR 0004](../decisions/0004-protected-ontology-files.md) and `CLAUDE.md` §3.4,
so any further row still needs an instruction naming the file.

The policy these rows are written against is the External Mapping Policy in
[PUBLICATION_AND_INTERLINKING_PLAN.md](PUBLICATION_AND_INTERLINKING_PLAN.md):
`exactMatch` only when identity is defensible in both directions, `closeMatch`
when the concepts differ in extension or granularity, `relatedMatch` for a
thematic relationship, and an authoritative source checked for every identifier.

---

## 1. What the ontology had before this tranche

Measured 2026-09-05 by loading the 18 manifest-owned modules and counting every
`skos:*Match`, `owl:equivalentClass`, `owl:equivalentProperty` and `owl:sameAs`
whose object is outside the SSTIM namespace:

| | count |
|---|---|
| mapping triples to an external vocabulary | 13 |
| SKOS concepts carrying at least one | 12 of 551 |
| OWL classes carrying at least one | 2 of 164 |
| external vocabularies reached | 2 (Wikidata, SNOMED CT) |

`make alignment-verify` dereferenced all 13 on 2026-09-05: every target exists,
none is obsolete, none is a paper about the subject rather than the subject, and
each carries `owl:Axiom` provenance with a `dct:date`. The existing mappings are
in good order. They are simply few, and they reach two sources.

**After tranche 1:** 70 mapping triples reaching four vocabularies. `make
alignment-verify` dereferenced all 70 on 2026-09-05 with nothing wrong, nothing
to review and nothing unreachable.

Per scheme, the three that matter most for interoperability:

| Scheme | concepts | mapped |
|---|---|---|
| `TechniqueScheme` | 39 | 3 |
| `NeuralSystemScheme` | 11 | 0 |
| `NeuralTargetSiteScheme` | 8 | 0 |
| `NeuralPhenomenonScheme` | 14 | 0 |

## 2. The instruments

Every identifier below was resolved at the service that mints it, on 2026-09-05.
Label similarity was used only to generate candidates, never to accept one.

| Authority | Endpoint used | Licence position |
|---|---|---|
| Wikidata | `wbgetentities` and `wbsearchentities` on `www.wikidata.org/w/api.php` | CC0, no constraint |
| MeSH | `id.nlm.nih.gov/mesh/lookup/descriptor`, `.json` records, and the NLM SPARQL endpoint for scope notes | NLM descriptors, identifiers referenced only |
| UBERON and other OBO | EBI OLS4 `api/search` and `api/terms` | CC BY 3.0 |
| SNOMED CT | `tx.fhir.org` `CodeSystem/$lookup` | licence restricted, see below |

The scope notes quoted in section 4 are the reviewer's evidence and are quoted
here in a working document. Following the rule the alignment module already
applies to SNOMED, the RDF itself would carry identifiers and SSTIM's own
rationale, never the external vocabulary's definition text as data.

## 3. Why this cannot be done by label search

The candidate search returned, for SSTIM's own English labels:

| SSTIM label | what an exact label match returns |
|---|---|
| brain | a scientific journal (`Q897386`), a family name, a French commune, and the rapper Lil Dicky |
| cortex | a journal, a Swedish band, a podcast, a crude oil tanker built in 2005, a 1988 video game |
| Vestibular | `Q3847496`, the Brazilian university entrance examination |
| Transcranial Direct Current Stimulation | the technique, then a 2017 article, then a clinical trial |
| Vagus Nerve Stimulation | the technique and three separate scientific articles |
| Biofeedback | the practice, an episode of The Bionic Woman, and a US journal |

This is the same failure that produced the three wrong mappings this repository
has already published (band QIDs resolving to a Van Halen album and a stock
exchange, MeSH `D012910` recorded as sensory stimulation when it is Snake
Venoms, SNOMED `229070002` recorded as sensory stimulation when it denotes
stretching exercises). `scripts/verify-alignments.py` now rejects the article and
clinical-trial class of error automatically by reading `P31`, and flags for
review any `exactMatch` or `closeMatch` whose target label shares no word with
SSTIM's, which is what would have caught the MeSH and SNOMED errors: both of
those identifiers exist and are active, and only their meaning was wrong. It can
still only check what is already asserted. Choosing the target is a human
judgment, which is what the rows below are for.

## 4. The rows, as applied

Each row names the authority's own intension, then says why the predicate is
what it is. Where a reviewer could reasonably choose differently, the
alternative is stated rather than hidden.

### 4.1 Clinical and instrumental techniques

| SSTIM term | Target | Proposed | Reason |
|---|---|---|---|
| `techTDCS` | `mesh:D065908` | `closeMatch` | MeSH: "a technique of brain electric stimulation therapy which uses constant, low current delivered via ELECTRODES placed on various locations on the scalp". Extensionally the same technique; MeSH frames it as therapy and SSTIM asserts no therapeutic commitment. `exactMatch` is defensible if the reviewer treats the therapy framing as indexing convention. |
| `techTDCS` | `wd:Q603398` | `closeMatch` | Same reasoning, same framing difference ("brain electric stimulation therapy"). |
| `techDBS` | `mesh:D046690` | `closeMatch` | MeSH scopes the descriptor by indication: "Therapy for MOVEMENT DISORDERS, especially PARKINSON DISEASE". SSTIM's definition carries no indication, so the two are not interchangeable. `narrowMatch` is the alternative reading if the scope note is taken as normative. |
| `techDBS` | `wd:Q618076` | `closeMatch` | "surgical treatment involving the implantation of a medical device". Treatment framing again, technique identical. |
| `techElectroconvulsiveTherapy` | `mesh:D004565` | `closeMatch` | MeSH: "Electrically induced CONVULSIONS primarily used in the treatment of severe AFFECTIVE DISORDERS and SCHIZOPHRENIA". Same procedure; MeSH names indications, SSTIM names the mechanism and the anaesthetic context. |
| `techElectroconvulsiveTherapy` | `wd:Q131543` | `closeMatch` | "medical procedure". Thin intension, so close rather than exact. |
| `techVagusNerveStimulation` | `mesh:D055536` | `closeMatch` | MeSH describes an implanted battery and adjunctive treatment of partial epilepsy and refractory depression. SSTIM covers implanted **and** transcutaneous delivery, so SSTIM is the wider concept. `narrowMatch` is the alternative if MeSH's implant scope is read strictly. |
| `techVagusNerveStimulation` | `wd:Q2062293` | `closeMatch` | "medical treatment that involves delivering electrical impulses to the vagus nerve". |
| `techRepetitiveTMS` | `mesh:D050781` | `broadMatch` | The MeSH descriptor is Transcranial Magnetic Stimulation, which covers single-pulse probing. SSTIM deliberately separates the repetitive protocol, and its scope note says a single pulse used to measure is not neuromodulation. The MeSH concept is strictly broader. |
| `techRepetitiveTMS` | `wd:Q263962` | `broadMatch` | "form of brain stimulation using magnetic fields". Same containment. |
| `techNeurofeedback` | `mesh:D058765` | `closeMatch` | MeSH: "a technique to self-regulate brain activities provided as a feedback". No therapy framing and no signal restriction; SSTIM adds "typically EEG" and requires sensory rendering. This is the strongest `exactMatch` candidate in the tranche. |
| `techNeurofeedback` | `wd:Q1306920` | `closeMatch` | "type of biofeedback". |
| `techBiofeedback` | `wd:Q864329` | `closeMatch` | Wikidata's definition is the general practice and matches SSTIM's closely. |
| `techBiofeedback` | `mesh:D001676` | `closeMatch` | The descriptor is "Biofeedback, Psychology" and its scope note is autonomic and therapeutic ("skin temperature, heartbeats, brain waves ... to self-control related conditions"). SSTIM includes muscle tension and asserts no condition. Neither concept contains the other, which is exactly what `closeMatch` is for. |
| `techPhoticDriving` | `mesh:D010775` | `broadMatch` | MeSH Photic Stimulation covers "bright light flashes or visual patterns" used during EEG. SSTIM's concept is the periodic-flicker subset used to drive a rhythm, so the MeSH concept is broader. |
| `techASMR` | `wd:Q4826866` | `relatedMatch` | The item is the response phenomenon, "phenomena of sensory perception". SSTIM's concept is the stimulation technique intended to evoke it. This mirrors the existing `voiceBinaural relatedMatch wd:Q863539` precedent. |
| `techAcousticStartle` | `mesh:D013216` | `relatedMatch` | The descriptor Reflex, Startle is the elicited response, not the eliciting protocol. A technique is related to the reflex it probes, not close to it. |

### 4.2 Neural phenomena

| SSTIM term | Target | Proposed | Reason |
|---|---|---|---|
| `phenomenonAuditorySteadyStateResponse` | `wd:Q123224658` | `closeMatch` | "electrophysiologic response to rapid auditory stimuli" against SSTIM's "steady-state neural response frequency-tagged to a periodic auditory stimulus". Same phenomenon, the item carries no boundary against neighbouring evoked responses. |
| `phenomenonFrequencyFollowingResponse` | `wd:Q5502870` | `narrowMatch` | The item is auditory: "evoked potential generated by periodic or nearly-periodic auditory stimuli". SSTIM's definition is modality-neutral, "a neural response that follows the periodicity of an applied stimulus", so the Wikidata concept is the narrower one. Asserting `closeMatch` here would hide a real difference. |
| `phenomenonAcousticStartleReflex` | `mesh:D013216` | `broadMatch` | MeSH Reflex, Startle is "a complex involuntary response to an unexpected strong stimulus" with no modality restriction. SSTIM's is the acoustic case. |
| `phenomenonSynapticTransmission` | `mesh:D009435` | `relatedMatch` | MeSH names the process. SSTIM's concept is "change in synaptic transmission", a phenomenon category in an evidence model, so the two are not the same kind of thing. Same reasoning as the existing `mechMultisensory` mapping. |

### 4.3 Neural systems and target sites

These eleven plus eight concepts are the cheapest real gain in the tranche: every
one has a stable UBERON class with a matching definition, and UBERON is the
vocabulary an OBO-adjacent consumer already resolves.

One predicate decision governs all of them. Under
[ADR 0021](../decisions/0021-controlled-value-semantics.md) an SSTIM controlled
value is an information category, not the real-world entity it classifies, and
each of these definitions reads "the X neural system **as a distributed target**"
or "X **as a stimulation target**". A category of targets is not identical to an
anatomical entity, so `closeMatch` is the conservative and recommended predicate
throughout and `exactMatch` should not be asserted on any row here. A reviewer
who wants the stronger statement should reach for a dedicated relation to the
anatomical class instead of a SKOS mapping predicate, which is a modeling
decision and needs an ADR rather than a row in a table.

| SSTIM term | UBERON | Wikidata | MeSH |
|---|---|---|---|
| `systemAuditory` | `UBERON:0016490` auditory system | `Q821413` | |
| `systemVisual` | `UBERON:0002104` visual system | `Q558363` | |
| `systemSomatosensory` | `UBERON:0003942` somatosensory system | `Q328835` | |
| `systemVestibular` | `UBERON:0004681` vestibular system | `Q596832` | `D000091282` |
| `systemOlfactory` | `UBERON:0005725` olfactory system | `Q1054094` | |
| `systemGustatory` | `UBERON:0001033` gustatory system | `Q1147588` | |
| `systemProprioceptive` | `UBERON:0025533` proprioceptive system | | |
| `systemInteroceptive` | `UBERON:0036255` interoceptive system | | |
| `systemMotor` | `UBERON:0025525` motor system | `Q2915553` | |
| `systemSensory` | `UBERON:0001032` sensory system | `Q56073037` | |
| `systemAutonomic` | `UBERON:0002410` autonomic nervous system | `Q171064` | `D001341` |
| `targetBrain` | `UBERON:0000955` brain | `Q1073` | `D001921` |
| `targetCentralNervousSystem` | `UBERON:0001017` central nervous system | `Q47273` | `D002490` |
| `targetPeripheralNervousSystem` | `UBERON:0000010` peripheral nervous system | `Q169953` | `D017933` |
| `targetSpinalCord` | `UBERON:0002240` spinal cord | `Q9606` | `D013116` |
| `targetCranialNerve` | `UBERON:0001785` cranial nerve | | `D003391` |

Two label divergences worth noting rather than silently smoothing:
`systemAutonomic` is labelled "autonomic system" in SSTIM while every authority
says "autonomic nervous system", and `systemProprioceptive` and
`systemInteroceptive` have UBERON classes but no clean Wikidata concept item
(Wikidata has `Q1129066` proprioception and `Q1668091` interoception, which are
senses, not systems, and would be a different mapping).

### 4.4 Deliberately not proposed

| SSTIM term | Rejected candidate | Why |
|---|---|---|
| `targetCortex` | `UBERON:0001851` cortex | The exact label match is wrong. UBERON's "cortex" is the outermost layer of any organ and subsumes adrenal cortex. The intended sense is presumably `UBERON:0000956` cerebral cortex plus `mesh:D002540`, but SSTIM's definition says only "cortical tissue as a stimulation target", which does not exclude cerebellar cortex. **Decide the intended sense before mapping.** |
| `targetPeripheralNerve` | `UBERON:0001021` nerve | UBERON's "nerve" is the general structure. No UBERON class is exactly "peripheral nerve"; `mesh:D010525` Peripheral Nerves exists and may be the better single target. Left for the second tranche. |
| `targetDeepBrainStructure` | any | No single anatomical class corresponds to "subcortical or deep brain structure". Mapping it would require picking an arbitrary representative. |
| `techUltrasoundNeuromod` | `mesh:D014464`, `wd:Q564897` | Both are ablative. MeSH Ultrasonic Therapy is "focused, high-frequency sound waves to produce local hyperthermia ... or to destroy the diseased tissue"; `Q564897` is high-intensity focused ultrasound. SSTIM's concept is low-intensity focused ultrasound neuromodulation, which is a different technique with the same words. This is the clearest trap in the whole search. |
| `techVibroacoustic` | `wd:Q7924691` | The item is "Vibroacoustic stimulation, antenatal test of fetal heart rate", a distinct obstetric procedure that shares the name. |
| `techRhythmicAuditoryCueing` | any | Wikidata has four clinical trials using rhythmic auditory stimulation and no concept item for the technique. See section 6. |
| `SensoryModalityScheme` (all six) | UBERON systems | The modality concepts would collide with `NeuralSystemScheme`, which already maps to those classes. Modalities should map to perception concepts (`mesh:D001307` Auditory Perception, `mesh:D014796` Visual Perception, and the corresponding Wikidata senses) if they map at all. That is a scheme-level decision and belongs in its own pass. |

## 5. What applying it involved

Done on 2026-09-05, and the same list applies to any later tranche:

1. the mapping triples in `static/ontology/sstim-alignments.ttl`, on an
   instruction naming that file;
2. an `owl:Axiom` provenance block per mapping carrying `dct:source`,
   `dct:date`, `prov:wasAttributedTo` and a `skos:editorialNote` giving the
   extension or intension reason, following the KR-09 pattern already there;
3. the `mesh:` (`http://id.nlm.nih.gov/mesh/`) and `uberon:`
   (`http://purl.obolibrary.org/obo/UBERON_`) prefixes, in the module and in
   `context.jsonld`;
4. `node scripts/sstim-manifest.mjs sync-checksums`, because the manifest pins a
   SHA-256 per module source and an edited module invalidates it;
5. `make validate`, then `make alignment-verify` to dereference the new targets.

## 6. Gaps found in the external record

The search also measured what the authorities do **not** have, which feeds
[WIKIDATA_CONTRIBUTION.md](WIKIDATA_CONTRIBUTION.md) stage 3 rather than this
file:

- **Transcranial alternating current stimulation has no Wikidata concept item.**
  Searching returns three clinical trials and cranial electrotherapy
  stimulation, which is a different technique. tACS has a large independent
  literature, so notability is not the obstacle.
- **Photic driving has none either**, only journal articles. MeSH covers the
  broader Photic Stimulation.
- **Rhythmic auditory stimulation has none**, only trials.
- `Q6898437` monaural beats is thin, which the existing `closeMatch` already
  records.

Each is an item a domain expert could create with sources, which is exactly the
contribute-before-publishing posture that document sets out.

---

## 7. Tranche 2 candidates: delivery media, body placements, modalities

Researched **and applied** 2026-09-06, on the maintainer's instruction naming the
file. §7.1 is in `sstim-alignments.ttl`; §7.2 and §7.3 are deliberately not, for
the reasons each section gives.

### 7.1 Delivery media · **applied 2026-09-06**, 23 rows over 16 concepts

MeSH is the right authority here, and a better fit than it was for the
techniques. Its physical-agent descriptors classify exactly what a delivery
medium is (light, sound, vibration, fields, radiation), and its scope notes are
precise enough to decide containment rather than leaving everything at
`closeMatch`. Every note below was read at the NLM SPARQL endpoint on 2026-09-06.

| SSTIM term | Target | Proposed | Reason, from the authority's own scope note |
|---|---|---|---|
| `mediumVisualLight` | `mesh:D008027` | `broadMatch` | MeSH Light is "that portion of the electromagnetic spectrum in the **visible, ultraviolet, and infrared** range". This concept is visible light delivered by a display, lamp or projector, so the descriptor is strictly broader. A naive mapping would have called these equal. |
| `mediumVisualLight` | `wd:Q76299` visible spectrum | `relatedMatch` | The item is a spectral band; this concept is a delivery medium. Related, not close. |
| `mediumAcousticEnergy` | `mesh:D013016` | `narrowMatch` | MeSH Sound classifies energy above the audible range as ultrasonic and below it as infrasonic, so the descriptor is the audible band. This concept is explicitly "whether or not it is audible", so it contains the descriptor. |
| `mediumAirConductedSound` | `mesh:D013016` | `broadMatch` | The descriptor covers transmission through solid, liquid **or** gas; this concept is the air path only. |
| `mediumMechanicalVibration` | `mesh:D014732` | `broadMatch` | MeSH Vibration is "a continuing periodic change in displacement with respect to a fixed reference", from any source. This concept requires delivery by an actuator, transducer, surface or object. |
| `mediumMechanicalVibration` | `wd:Q3695508` | `broadMatch` | Same containment against Wikidata's general mechanical phenomenon. |
| `mediumFocusedUltrasound` | `mesh:D000069453` | `broadMatch` | Ultrasonic Waves is the frequency band; this concept adds spatial focusing on a target. Note this is **not** `mesh:D057086` High-Intensity Focused Ultrasound Ablation, the trap tranche 1 rejected. |
| `mediumFocusedUltrasound` | `wd:Q162564` ultrasound | `broadMatch` | Same reasoning. |
| `mediumInfraredRadiation` | `mesh:D007259` | `closeMatch` | Infrared Rays is the same band. The descriptor adds therapeutic-heat and food-warming usage, which this vocabulary does not, so close rather than exact. |
| `mediumInfraredRadiation` | `wd:Q11388` | `closeMatch` | The radiation type, matching the band this concept names. |
| `mediumUltravioletRadiation` | `mesh:D014466` | `closeMatch` | Ultraviolet Rays runs "immediately below the visible range and extending into the x-ray frequencies", so its upper reach exceeds the optical UV this concept models. Close, with the divergence recorded. |
| `mediumUltravioletRadiation` | `wd:Q11391` | `closeMatch` | Same band, no exposure framing. |
| `mediumElectromagneticField` | `mesh:D004574` | `closeMatch` | "Fields representing the joint interplay of electric and magnetic forces", which is what this concept models as a medium. |
| `mediumElectromagneticField` | `wd:Q177625` | `closeMatch` | The physical field. |
| `mediumElectromagneticRadiation` | `mesh:D060733` | `closeMatch` | Same phenomenon, described as waves of oscillating electric and magnetic fields. |
| `mediumAppliedMagneticField` | `mesh:D060526` | `closeMatch` | Magnetic Fields is "areas of attractive or repulsive force surrounding magnets"; this concept additionally requires that the field be *applied* as the delivered medium. |
| `mediumAppliedMagneticField` | `wd:Q11408` | `closeMatch` | Same, against the physics concept. |
| `mediumAppliedElectricCurrent` | `mesh:D004560` Electricity | `broadMatch` | The descriptor spans "electric charges at rest and in motion", so it includes the electrostatics this concept excludes. |
| `mediumAppliedElectricCurrent` | `wd:Q11651` electric current | `closeMatch` | Current specifically, which is what this concept delivers, minus the through-electrodes requirement. |
| `mediumAirflow` | `mesh:D000392` Air Movements | `closeMatch` | "The motion of air currents". This concept adds the purpose, a tactile, thermal or proximity cue, which is an intension difference and not an extension one. |
| `mediumOlfactoryChemicalExposure` | `mesh:D009812` Odorants | `relatedMatch` | The descriptor names the **substances**; this concept names an **exposure**. Different kinds of thing, the same distinction that keeps `phenomenonSynapticTransmission` at related. |
| `mediumPharmacologicalAgent` | `mesh:D004364` | `closeMatch` | Pharmaceutical Preparations requires a finished dosage form, which this concept does not. |
| `mediumThermalEnergy` | `wd:Q209233` | `closeMatch` | MeSH splits this across Hot Temperature and Cold Temperature, neither of which alone corresponds, so only the Wikidata row is proposed. |

Two consequences of applying it. The alignment module now reaches the exposure
namespace for the first time, so it declares `https://w3id.org/sstim/exposure` in
`dct:requires` and the manifest's `requires` for the module was extended to
match, which `sstim-manifest check` enforces. And `make alignment-verify` now
prints two REVIEW lines, both correct: `mediumAirflow` against "Air Movements"
and `mediumPharmacologicalAgent` against "Pharmaceutical Preparations" share no
word with our labels, which is exactly the check that would have caught MeSH
D012910. They are left flagged rather than special-cased, with the reason written
into the module.

Eleven media are deliberately left unmapped: `mediumChemicalAgent`,
`mediumContactAcousticVibration`, `mediumFluidMotion`,
`mediumGustatoryChemicalExposure`, `mediumLiquidGelImmersion`,
`mediumMechanicalForce`, `mediumRespiratoryCue`, `mediumRigidSurfaceContact`,
`mediumStereoscopicVisualPresentation`, `mediumTextileClothingContact` and
`mediumThermalContact`. Label search returned an album, a video game, a camping
festival and a run of journal articles for several of them, and nothing
defensible for the rest. `mediumAirflow` is the warning that applies to all of
them: its exact-label Wikidata hit, `Q4698686`, is airflow **as a measurement**,
not moving air, and the MeSH descriptor is the right target instead.

### 7.2 Body placements, 15 concepts: use a property, not a mapping predicate

UBERON has a clean class for nearly every placement (`ear`, `eye`, `hand`,
`foot`, `mouth`, `nose`, `joint`, `head`, `trunk`), which makes this look like the
easiest tranche and is the reason it should be handled differently.

A body placement is **where a device or exposure is placed**, not the anatomical
entity itself. `placementEars` is not almost the same concept as UBERON's ear; it
is a delivery-position category that refers to the ear. `skos:closeMatch` would
assert near-interchangeability between a position category and an organ, which is
a weaker claim than tranche 1 made for neural systems and target sites, where the
concept at least denotes the same thing under an information-artifact reading
(ADR 0021).

The honest construction is a property, for example `sstim-ex:atAnatomicalSite`
with UBERON classes as values. It says the true thing (this placement is at that
anatomical site) and leaves the mapping predicates for concept-to-concept
relations. That is a modeling decision needing an ADR rather than a row in a
table, and it would still not cover `placementNearbyEnvironment`,
`placementWholeBody`, or the left/right pairs: UBERON has no `left ear` class,
laterality being a PATO qualifier.

**Recommendation: do not map this scheme with SKOS predicates. Open an ADR, or
leave it unmapped.**

### 7.3 Sensory modalities, 6 concepts: still blocked on a scheme-level decision

Unchanged from §4.4. The modality concepts must not map to the same UBERON
classes as `NeuralSystemScheme`, which already does. The available targets are
perception concepts (`mesh:D001307` Auditory Perception, `mesh:D014796` Visual
Perception, and the corresponding Wikidata senses), and whether a modality is the
perception, the sense or the channel is a question about the scheme rather than
about any one row.

---

## 8. Tranche 3: signal shapes, audio noise colours, study designs · **applied 2026-09-07**

17 rows, all to Wikidata, taking the module to 110 mappings. Researched and
applied the same day, and published to Wikidata the same hour, which is the first
time the loop ran end to end from this machine.

| SSTIM term | Target | Proposed | Reason |
|---|---|---|---|
| `shapeSine` | `wd:Q207527` sine wave | `closeMatch` | The item is the mathematical curve; the concept is the controlled value naming that shape. ADR 0021 again, so not exact. |
| `shapeSquare` | `wd:Q1136640` | `closeMatch` | Same, and the item carries no duty-cycle boundary where the definition does. |
| `shapeTriangle` | `wd:Q1257456` | `closeMatch` | Same. |
| `shapeSawtooth` | `wd:Q1742397` | `closeMatch` | Same; the item does not distinguish the mirrored ramp this concept admits. |
| `shapeNoise` | `wd:Q17104942` noise (signal processing) | `closeMatch` | **Deliberately not `wd:Q179448`**, noise as unwanted sound, which matches the label better and is the wrong subject. |
| `shapeEnvelope` | `wd:Q5380913` envelope (waves) | `closeMatch` | **Deliberately not `wd:Q170124`**, the stationery item, which the label search returned first. |
| `audioNoiseWhite` | `wd:Q381287` | `closeMatch` | Equal intensity across frequencies. |
| `audioNoisePink` | `wd:Q974572` | `closeMatch` | Amplitude inversely proportional to frequency. |
| `audioNoiseBrownRed` | `wd:Q1437483` Brownian noise | `closeMatch` | Same convention under a different colour name. |
| `audioNoiseGrey` | `wd:Q2380254` gray noise | `closeMatch` | Psychoacoustic equal-loudness contour, almost our definition word for word. |
| `audioNoiseBlue` | `wd:Q12345729` | `closeMatch` | A thin item, no description or type: close is the strongest defensible claim, as for monaural beats. |
| `audioNoiseVioletPurple` | `wd:Q31073746` | `closeMatch` | Typed as noise, no description; same reservation. |
| `audioNoiseBlackSilence` | `wd:Q502261` silence | `closeMatch` | The concept additionally covers muting and deliberate absence, a stimulation-context extension. |
| `designRandomizedControlledTrial` | `wd:Q1436668` | `closeMatch` | The experimental method. |
| `designObservational` | `wd:Q818574` | `closeMatch` | Inference without experimenter-controlled allocation. |
| `designControlledTrial` | `wd:Q70447452` | `broadMatch` | The item does not exclude randomised allocation; this concept is explicitly the non-randomised case, so the item is broader. |
| `designCaseReport` | `wd:Q2782326` | `closeMatch` | The item calls itself a publication type while this is a study design. Nearly coextensive, so close, with the framing recorded. |

**Why no MeSH row anywhere in this tranche.** MeSH's study-design descriptors are
publication types: `D016449` describes an *article reporting* a randomised trial,
not the design of the study it reports, which is what an evidence assessment
classifies. The Wikidata method items are the right subject and the MeSH ones are
a neighbouring one, so the whole scheme goes to Wikidata.

**Not mapped:** `shapeSampled`, `designMixedDesigns` and `designUnknownDesign` are
bookkeeping values with no external counterpart, and `designPreclinicalExperiment`
has no defensible target: its nearest item, `wd:Q7239206`, is preclinical
development as a stage of drug development rather than an experimental design.

---

## 9. Tranche 4: sleep, evoked responses, quantities, modulation · **applied 2026-12-31**

20 rows, all to Wikidata, taking the module to 130 mappings. Published on
Wikidata and added to `sstim-alignments.ttl` the same day, on the maintainer's
instruction naming the file. The rows are written as SSTIM states them, so the
two `broadMatch` rows read *narrow match* on the Wikidata item.

| SSTIM term | Target | Relation | Reason |
|---|---|---|---|
| `sleepSpindle` | `wd:Q2738302` sleep spindle | `closeMatch` | The same EEG event. |
| `smrOscillation` | `wd:Q4736045` sensorimotor rhythm | `closeMatch` | The same rhythm. Not `wd:Q4309957`, mu wave, which is a different item. |
| `phenomenonVisualSteadyStateResponse` | `wd:Q7605226` steady state visually evoked potential | `closeMatch` | "Brain responses phase-locked to periodic visual stimulation". |
| `phenomenonAcousticStartleReflex` | `wd:Q430986` startle response | `broadMatch` | The item is the startle response to any sudden stimulus; this concept is the acoustic case. |
| `sleepRem` | `wd:Q211402` rapid eye movement sleep | `closeMatch` | The same stage. |
| `sleepN3` | `wd:Q3964845` slow-wave sleep | `closeMatch` | The item is "3rd and 4th sleep stage", which the definition here names as slow-wave sleep. |
| `quantitySoundPressureLevel` | `wd:Q14515278` sound pressure level | `closeMatch` | The level in decibels, not `wd:Q1068172`, sound pressure. |
| `quantityLoudnessLevel` | `wd:Q20737167` loudness level | `closeMatch` | The level in phon, which the item marks as different from loudness. |
| `quantityLuminance` | `wd:Q355386` luminance | `closeMatch` | The same photometric quantity. |
| `quantityIlluminance` | `wd:Q194411` illuminance | `closeMatch` | The same quantity. |
| `quantityIrradiance` | `wd:Q830654` irradiance | `closeMatch` | The same quantity. |
| `quantityLuminousFlux` | `wd:Q107780` luminous flux | `closeMatch` | The same quantity. |
| `quantityCurrentDensity` | `wd:Q234072` electric current density | `closeMatch` | The same quantity; here it is stated per area of electrode or tissue. |
| `quantityElectricFieldStrength` | `wd:Q20989` electric field strength | `closeMatch` | The same quantity; here it is usually the field induced in tissue. |
| `mechanismAmplitudeModulation` | `wd:Q183755` amplitude modulation | `closeMatch` | The same operation; the item frames it as radio transmission. |
| `mechanismFrequencyModulation` | `wd:Q181417` frequency modulation | `closeMatch` | Same framing difference. |
| `paramDutyCycle` | `wd:Q557120` duty cycle | `closeMatch` | "Fraction of a given period in which a signal or system is active". |
| `synthesisSystematicReview` | `wd:Q1504425` systematic review | `closeMatch` | The item is also a publication type. |
| `synthesisMetaAnalysis` | `wd:Q815382` meta-analysis | `closeMatch` | The statistical method. |
| `techSonification` | `wd:Q1416058` sonification | `broadMatch` | The item is any use of non-speech sound to convey information; this concept is limited to physiological and behavioural signals. |

**Considered and left out:** `sleepWake` against `wd:Q246710` wakefulness, a
state of consciousness where this concept is a scored sleep stage;
`referencePainThreshold` against `wd:Q1098125` and `referenceHearingThreshold`
against `wd:Q1504201`, population thresholds where these concepts are measured
for one participant; `measuredEeg` against `wd:Q4531136`, limited to the scalp;
and `quantityTempo` against `wd:Q189214`, a musical concept. No item was found
for the N1 and N2 sleep stages or for the slow oscillation.
