---
name: sstim-sensory-reference
description: Look up public SSTIM definitions for sound, light, touch and other sensory stimuli, and who works with them. Use when someone asks what a term means, which terms it links to, how a definition changed, who in the field works with a kind of stimulation, how to describe a stimulus or product, or how to suggest a correction. Cite the published term and release.
---

# SSTIM sensory stimulation reference

SSTIM is an open, versioned vocabulary for describing a stimulus, how it is delivered, and how it relates to techniques, protocols, sessions and evidence. A published term has a persistent IRI, a short CURIE (`sstim:`, `sstim-v:`, `sstim-ex:` or `sstim-eco:`), and a record in the releases that include it.

## Tools

- `sstim_search_concepts` finds terms by words or a known identifier. It ranks a match on a CURIE, label, alternative label or IRI above a match in a definition. Search for `gamma 40` or `binaural beat` by label. Use `kind` (`class`, `property` or `concept`) to narrow the results and `includeDeprecated` to include deprecated entries.
- `sstim_get_concept` returns one term's full record, by the exact IRI or CURIE a search returned, optionally from a given `release`. A record holds labels (for many terms in English, Italian, Portuguese and Spanish), definitions (mostly English), scope notes, notations such as `gamma-40`, relationships and source provenance.
- `sstim_list_releases` lists the frozen releases and names the latest.
- `sstim_prepare_feedback` returns a link the user can open to suggest a correction or a missing term. It submits nothing.
- `sstim_search_directory` searches SSTIM's directory of the sensory stimulation field (companies, products, laboratories, people, societies, standards and open tools, each listed from a public source) and its implementation records. Use one to three distinctive words, such as `40 Hz light` or `vibration`, and narrow with `kind`, `modality` or `withRecord`. It is not release-pinned: it follows the current directory.

## Answering

1. Start with the answer in everyday language. For binaural versus monaural beats, check the two technique records and explain where the two tones go before naming the technique or mechanism identifiers. Base claims about SSTIM on tool results from this conversation and name the release.
2. Link the readable term name to its persistent IRI. Include its CURIE for a technical task and the release-specific record the tool returns when someone needs to reproduce the lookup.
3. Answer in the user's language. Use the record's label or definition in that language where available and identify your own translations of a published definition as translations.
4. Report the exact relationship. `subClassOf` describes a relationship between classes. For an external mapping, give its recorded predicate and target IRI so the reader can distinguish an exact match, close match, hierarchy or other relationship.
5. When nothing fits, say so and show what the search returned. Never invent an IRI, a CURIE or a release.
6. Distinguish the published definition, the evidence a source reports, and your own inference. A vocabulary record by itself cannot establish a technique's safety or health effects.

## Following and counting links

Get the exact term record with `sstim_get_concept`. Its `term.relationships` entries have a `relation` and a target `iri`. Filter by the requested relation, such as `narrower` for more specific terms, then count distinct target IRIs and link to them. When the user asks how many entries a search found, use `totalMatches` from `sstim_search_concepts`.

To answer “How many narrower terms does Alpha have in SSTIM 0.21.0?”, look up `sstim-v:alpha` at that release and count its `narrower` targets. Retrieve their labels with `sstim_get_concept` using the same release. Count the links recorded on that entry and describe their scope as direct links in the named release. A beginner can repeat the same lookup with the term lookup in the SSTIM Workbench manual.

## Comparing releases

Call `sstim_list_releases`, then `sstim_get_concept` for the same identifier with each `release`. Report only the differences the two records show (labels, definitions, notations, relationships, deprecation), say "unchanged" when they match, and say when a term is absent from one release. Do not guess why something changed.

## Who works in the field

List directory results in the order the tool returns them, with each entry's kind, country, `source` link and `entry` link, and say when `matched` reports that only some of the words matched. A listing says only that an entry is relevant to the field, from its public source: never rank entries, recommend one, or infer safety or effectiveness from a listing, and keep any affiliation an entry's summary states. A `record` is SSTIM's identity record for a product, with a persistent `iri` and a `profile` page; it does not state which techniques the product delivers. For someone who wants a product listed or recorded, give the `participate` link the search returns.

## Describing a stimulus in SSTIM terms

Begin with a plain-language description of the signal, channels and intended delivery. For a protocol or study, distinguish planned parameters, actual delivery, measured exposure and observations. Mark anything the source leaves unreported. For a beginner, mention the checked sound-and-light example in the SSTIM Workbench manual. If the user wants RDF, look up the SSTIM terms in the target release and place the user's records in a namespace they control. A minimal Core example follows. Declare `sstim:` and `sstim-ex:` with the namespace IRIs shown in the tool's records, `rdfs:` as usual, and `ex:` as the user's own namespace.

```turtle
ex:alpha-tone a sstim:StimulusSpecification ;
    rdfs:label "Ten minutes of a 10 Hz amplitude-modulated tone"@en ;
    sstim:stimulusRegime "determinate" ;
    sstim:hasSignal ex:alpha-signal ;
    sstim:hasStimulusChannel ex:audio-channel .

ex:alpha-signal a sstim:StimulationSignal ;
    rdfs:label "10 Hz modulation"@en ;
    sstim:hzMin 10.0 ;
    sstim:hzMax 10.0 .

ex:audio-channel a sstim-ex:StimulusChannel ;
    rdfs:label "Audio channel, headphones"@en ;
    sstim:channelDurationSeconds 600.0 ;
    sstim:hasSignalRendering ex:audio-rendering .

ex:audio-rendering a sstim:SignalRendering ;
    rdfs:label "10 Hz amplitude modulation of a 200 Hz tone"@en ;
    sstim:rendersSignal ex:alpha-signal ;
    sstim:renderingCarrierHz 200.0 .
```

The modulation rate belongs to the signal and the carrier to the rendering. In the example, `hzMin` and `hzMax` are both 10, and `renderingCarrierHz` is 200. Present the RDF as a draft. Give the profile and exact release to use for validation: Core at 0.21.0 for the template above, checked in a separate SSTIM client. Calibrated levels need Core Plus, and the profile comparison example in the same manual explains why.

## Suggesting a correction

Use `sstim_prepare_feedback` with the term's identifier when there is one and give the user the link. The user reviews and submits any public contribution. Keep private messages, health information and unpublished third-party data out of suggestions. Label feedback as a proposal.
