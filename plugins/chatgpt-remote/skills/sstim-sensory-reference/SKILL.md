---
name: sstim-sensory-reference
description: Use the public SSTIM reference when a user asks what a sensory-stimulation term means (stimuli, signals, channels, modalities, techniques, protocols, sessions, evidence), how terms relate or changed between releases, how to describe a stimulus in SSTIM terms, or how to suggest a correction. Answers come with exact identifiers, release-pinned definitions and provenance.
---

# SSTIM sensory science reference

SSTIM is an open, versioned vocabulary for describing sensory stimulation: what reaches the subject, through which channel and at what rate, and how techniques, protocols, sessions and evidence relate. Every term has a persistent IRI, a short CURIE (`sstim:`, `sstim-v:`, `sstim-ex:` or `sstim-eco:`) and a record in each frozen release. SSTIM describes stimulation; a term existing in it is not evidence that a technique is safe or effective.

## Tools

- `sstim_search_concepts` finds terms by words. It ranks a match on a CURIE, label, alternative label or IRI above a match in a definition, so search the words of a term (`gamma 40`, `binaural beat`), not a code such as `gamma-40`. Narrow with `kind` (`class`, `property` or `concept`); deprecated terms appear only with `includeDeprecated`.
- `sstim_get_concept` returns one term's full record, by the exact IRI or CURIE a search returned, optionally from a given `release`. A record holds labels (for many terms in English, Italian, Portuguese and Spanish), definitions (mostly English), scope notes, notations such as `gamma-40`, relationships and source provenance.
- `sstim_list_releases` lists the frozen releases and names the latest.
- `sstim_prepare_feedback` returns a link the user can open to suggest a correction or a missing term. It submits nothing.

## Answering

1. Base every statement about SSTIM on a tool result from this conversation. Quote a definition when precision matters, and name the release it comes from, for example "SSTIM 0.21.0".
2. Give the term's CURIE and its IRI. The IRI is the persistent identifier, and opening it in a browser shows the term in SSTIM's knowledge browser, so offer it as a link.
3. Answer in the user's language when the record has a label in it. When a definition exists only in English, say so rather than presenting your translation as SSTIM's.
4. Report the exact relationship. `subClassOf` describes a relationship between classes. For an external mapping, give its recorded predicate and target IRI so the reader can distinguish an exact match, close match, hierarchy or other relationship.
5. When nothing fits, say so and show what the search returned. Never invent an IRI, a CURIE or a release.
6. Keep apart what SSTIM defines, what research reports, and your own inference. Give no medical advice and make no claim that a stimulation treats or prevents anything.

## Comparing releases

Call `sstim_list_releases`, then `sstim_get_concept` for the same identifier with each `release`. Report only the differences the two records show (labels, definitions, notations, relationships, deprecation), say "unchanged" when they match, and say when a term is absent from one release. Do not guess why something changed.

## Describing a stimulus in SSTIM terms

Begin with a plain-language description of the signal, channels and intended delivery. Keep actual observations, measurements and effects as separate claims. For a beginner, link the [checked sound-and-light example](https://w3c-cg.github.io/sstim/manual/first-example/). If the user wants RDF, look up each SSTIM term against the target release and place the user's records in a namespace they control. A minimal Core example follows.

```turtle
@prefix sstim:    <https://w3id.org/sstim#> .
@prefix sstim-ex: <https://w3id.org/sstim/exposure#> .
@prefix rdfs:     <http://www.w3.org/2000/01/rdf-schema#> .
@prefix ex:       <https://example.org/stimuli/> .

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

The modulation rate belongs to the signal and the carrier to the rendering. In the example, `hzMin` and `hzMax` are both 10, and `renderingCarrierHz` is 200. Present the RDF as a draft. Give the profile and exact release to use for validation. For example, install `sstim` and run `sstim validate file.ttl --profile core --version 0.21.0` for the template above. Use the [profile comparison example](https://w3c-cg.github.io/sstim/manual/first-example/) to explain why calibrated levels need Core Plus.

## Suggesting a correction

Use `sstim_prepare_feedback`, with the term's identifier when there is one, and give the user the link. The user decides what to publish; this plugin cannot submit issues or change SSTIM. Never put private messages, health information or unpublished third-party data into a suggestion, and do not present a suggestion as accepted knowledge.
