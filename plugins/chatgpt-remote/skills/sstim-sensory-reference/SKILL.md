---
name: sstim-sensory-reference
description: Use SSTIM to explain sensory-stimulation terms, follow their links, compare published releases, find who works in the field, draft a stimulus description, or suggest a correction.
---

# SSTIM sensory stimulation reference

SSTIM publishes a vocabulary for describing sensory stimuli and their
delivery. Use the public SSTIM records to answer questions about the
vocabulary and cite the release you used.

## Explain a term

1. Use `sstim_search_concepts` with words from the term, such as `binaural beat`
   or `gamma 40`. Use `kind` to narrow by class, property or concept and
   `includeDeprecated` to include deprecated entries.
2. Use `sstim_get_concept` with the exact IRI or CURIE and the requested or
   search release. Start here when the user provides an exact identifier.
   Report a missing or ambiguous match and show the closest results.
3. Answer in everyday language first. For binaural and monaural beats,
   explain where the two tones go using both technique records. Link each term
   name to its IRI and give the release. Include `detailUrl` for a reproducible
   lookup. Use published labels in the user's language where available and
   identify any translation you provide.
4. Describe the recorded relationship and target for mappings. Distinguish the
   vocabulary, evidence from cited research, and your own inference. A term
   record alone cannot establish safety or effectiveness. Keep the answer
   within the scope of reference information when asked for medical advice.

## Follow links or compare versions

- For direct links, filter `term.relationships` by `relation` and count distinct
  target `iri` values. For Alpha in 0.21.0, use `sstim-v:alpha` and the
  `narrower` relation. Get the target labels in the same release and link them.
  For search-result counts use `totalMatches`.
- Use `sstim_list_releases` to confirm available versions. Look up the same
  identifier with `sstim_get_concept` for each release. Report the differences
  the records show, or state that the term is unchanged or absent from one
  release where the tool establishes that.

## Find who works in the field

Use `sstim_search_directory` with one to three distinctive words, such as
`40 Hz light` or `vibration`. Narrow with `kind` (company, product, lab,
person, organization, standard, project), `modality` or `withRecord`.

- List entries in the order returned, each with its kind, country, `source`
  link and `entry` link. Say so when `matched` is "some of the words".
- A listing says only that an entry is relevant to the field, from its public
  source. Never rank entries, recommend one, or infer safety or effectiveness.
  Keep any affiliation an entry's summary states.
- A `record` is SSTIM's identity record for a product, with a persistent `iri`
  and a `profile` page. It does not state which techniques the product
  delivers. Link the profile page when there is one.
- To list a product or ask for its record, give the `participate` link the
  search returns.

## Describe a stimulus

Start with the signal, channels and intended delivery. Report measurements
and observations separately. For RDF, verify the terms in the target release
and use the user's own namespace. This Core example distinguishes a 10 Hz
modulation rate from a 200 Hz carrier.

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

Label the RDF as a draft and give the profile and release to use in a
separate validator. Check this example with
`sstim validate file.ttl --profile core --version 0.21.0`.
For calibrated levels, see the [Core Plus example](https://w3c-cg.github.io/sstim/manual/first-example/).

## Suggest a correction

Use `sstim_prepare_feedback` with the term's identifier when available. Give
the user the link to review and submit. Keep personal information, private
messages and unpublished third-party data out of suggestions.
