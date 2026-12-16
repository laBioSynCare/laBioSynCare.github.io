// Product profiles: what a product's owner publishes about it, quoted, sourced
// and mapped to SSTIM terms (ADR 0075).
//
// A profile is not an SSTIM record. SSTIM's own statement about a product is its
// implementation record (static/ontology/instances/implementations/), which
// states identity only (docs/ecosystem/IMPLEMENTATION_PUBLICATION.md). Until
// ADR 0072 is decided, SSTIM has no way to assert which techniques a product
// delivers, so everything below is labelled as reported by the product, with
// the public page it comes from and the day it was checked.
//
// The term mappings are a curator's reading of the product's own words against
// SSTIM definitions. `match: 'same'` means the product's name and the SSTIM term
// denote the same technique or feature by their published definitions;
// `'related'` means the term is the nearest SSTIM has and says how it differs.
// A mapping never says SSTIM has checked delivery, quality or effect.
//
// Any product with a committed implementation record can have a profile, under
// the same rules, whoever owns it. Keep product copy wellness-framed (CLAUDE.md
// §3.5): quote the owner, do not paraphrase a claim upward.

import { AETERNI_URL } from '../externalLinks.js'
import {
  BIOSYNCARE_IRI,
  BSC_FRAMEWORK_TECHNIQUE,
  SSTIM,
  SSTIM_EX,
  SSTIM_ORGANIZATION,
  SSTIM_V,
} from '../../rdf/namespaces.js'

/** The profile the showcase page features. Any profile id works here. */
export const SHOWCASE_PROFILE = BIOSYNCARE_IRI.value

const BSC_LLMS = 'https://biosyncare.com/llms-full.txt'
const BSC_FAQ = (n) => `https://biosyncare.com/support#faq-${n}`

export const PRODUCT_PROFILES = [
  {
    implementation: BIOSYNCARE_IRI.value,
    directoryId: 'biosyncare',
    // Every quote and link below was read from the live pages on this day.
    checked: '2026-12-16',
    organization: {
      name: 'Æterni Anima',
      iri: SSTIM_ORGANIZATION('aeterni-anima').value,
      url: AETERNI_URL,
    },
    affiliation:
      'BioSynCare is developed by Æterni Anima, the group of SSTIM’s maintainer, and supports the ' +
      'development of SSTIM and SSTIM Workbench. It is the first worked example because its owner can ' +
      'answer for every statement on this page; the same template is open to any product, on the same terms.',
    review: {
      state: 'self-review-pending',
      label: 'Owner review pending (self review)',
      text:
        'Compiled by SSTIM’s curator from BioSynCare’s public documentation. The owner’s review is ' +
        'pending, and it will be a self review, because the owner’s group also maintains SSTIM. ' +
        'No independent party has reviewed this profile.',
    },
    sourceDocument: { title: 'BioSynCare: full public content for LLMs', url: BSC_LLMS },
    summary: {
      quote:
        'Commercial multiplatform end-user application for structured rhythmic-audio sensory ' +
        'stimulation, guided breathing, and wellness routines on web, iOS, and Android.',
      source: BSC_LLMS,
    },
    tagline: {
      quote:
        'Complete, evidence-informed sessions combining rhythmic audio, guided breathing, and sensory ' +
        'design for focus, relaxation, meditation, and sleep preparation.',
      source: BSC_LLMS,
    },
    scope: {
      quote: 'BioSynCare is a wellness platform, not a diagnostic or treatment service.',
      source: BSC_LLMS,
    },
    uses: {
      items: ['Focus', 'Relaxation', 'Meditation', 'Sleep preparation'],
      source: BSC_LLMS,
    },
    modalities: [
      {
        label: 'Auditory',
        term: SSTIM_V('modalityAuditory').value,
        quote: 'It primarily uses rhythmic audio',
        source: BSC_FAQ(4),
      },
      {
        label: 'Visual',
        term: SSTIM_V('modalityVisual').value,
        quote:
          'may include gentle breathing-style visual guidance. It is not designed around rapid flashing ' +
          'or strobe-like visuals.',
        source: BSC_FAQ(4),
      },
    ],
    techniques: [
      { label: 'Binaural beats', term: SSTIM_V('techBinauralBeats').value, match: 'same', source: BSC_FAQ(5) },
      { label: 'Monaural beats', term: SSTIM_V('techMonauralBeats').value, match: 'same', source: BSC_FAQ(6) },
      { label: 'Isochronic tones', term: SSTIM_V('techIsochronicTones').value, match: 'same', source: BSC_FAQ(7) },
      { label: 'Colored noises', term: SSTIM_V('techBroadbandNoise').value, match: 'same', source: BSC_FAQ(1) },
      {
        label: 'Guided breathing',
        term: SSTIM_EX('mediumRespiratoryCue').value,
        match: 'related',
        note: 'SSTIM records breathing guidance as a respiratory cue, a delivery medium, rather than as a stimulation technique.',
        source: BSC_FAQ(15),
      },
      {
        label: 'Martigli waves',
        term: BSC_FRAMEWORK_TECHNIQUE('martigli-breathing-oscillation').value,
        match: 'same',
        note: 'Defined by the BSC framework, outside SSTIM’s own vocabulary.',
        source: BSC_FAQ(9),
      },
      {
        label: 'Martigli-Binaural',
        term: BSC_FRAMEWORK_TECHNIQUE('martigli-binaural-hybrid').value,
        match: 'same',
        note: 'Defined by the BSC framework, outside SSTIM’s own vocabulary.',
        source: BSC_FAQ(9),
      },
      {
        label: 'Symmetry patterns',
        term: BSC_FRAMEWORK_TECHNIQUE('symmetry-permutation-entrainment').value,
        match: 'same',
        note: 'Defined by the BSC framework, outside SSTIM’s own vocabulary.',
        source: BSC_FAQ(10),
      },
      { label: 'Soundscapes', term: null, source: BSC_FAQ(1) },
      { label: 'Panning dynamics', term: null, source: BSC_FAQ(1) },
    ],
    capabilities: [
      {
        label: 'Breathing pace set by the user',
        quote: 'The exact pace is user-controlled.',
        term: SSTIM('breathingPeriodInitial').value,
        match: 'related',
        note: 'SSTIM states a breathing guide as a period in seconds; the product does not publish its range.',
        source: BSC_FAQ(15),
      },
      {
        label: 'Stereo headphones recommended',
        quote: 'Stereo headphones are strongly recommended.',
        term: SSTIM_EX('capabilityHeadphones').value,
        match: 'same',
        source: BSC_FAQ(2),
      },
      {
        label: 'Sessions generated on request by an AI agent (Seraphony)',
        quote: 'Seraphony is BioSynCare’s AI agent that generates personalized session presets on demand.',
        term: null,
        source: BSC_FAQ(11),
      },
      {
        label: 'Shared sessions in real-time sync (Rooms)',
        quote: 'Rooms are a collaborative feature that lets multiple people run the same session in real-time sync.',
        term: null,
        source: BSC_FAQ(12),
      },
    ],
    platforms: {
      quote:
        'BioSynCare runs on the web (any modern browser), on iPhone through the App Store, and on ' +
        'Android through Google Play.',
      source: BSC_FAQ(3),
    },
    aiAccess: [
      {
        label: 'MCP server operated by BioSynCare',
        url: 'https://biosyncare.com/mcp',
        quote:
          'lets Claude, ChatGPT or any Model Context Protocol client search and recommend sessions, ' +
          'explain methods, answer support questions and run a breathing pacer, using the published ' +
          'copy (read-only, no sign-in)',
        source: BSC_LLMS,
      },
      { label: 'llms.txt summary for AI systems', url: 'https://biosyncare.com/llms.txt', source: BSC_LLMS },
      { label: 'llms-full.txt, the complete public copy', url: BSC_LLMS, source: BSC_LLMS },
    ],
    // What developerExamples() printed when run against the live identifier
    // and the released vocabulary, shown beside the code with this date.
    // Re-run them after a release or a record change (PRODUCT_PROFILES.md).
    exampleOutputs: {
      ran: '2026-12-16',
      outputs: {
        javascript: "BioSynCare [ 'Android', 'Web', 'iOS', 'iPadOS' ]",
        python: 'BioSynCare https://w3id.org/sstim/implementation/biosyncare',
        terms: [
          'sstim-v:techIsochronicTones Isochronic Tone Stimulation',
          'sstim-v:mechanismAmplitudeModulation Amplitude modulation',
          'sstim:AudioTrack Audio Track',
        ].join('\n'),
      },
    },
    documentation: [
      { label: 'Support and frequently asked questions', url: 'https://biosyncare.com/support' },
      { label: 'Binaural beats', url: 'https://biosyncare.com/binaural-beats' },
      { label: 'Monaural beats', url: 'https://biosyncare.com/monaural-beats' },
      { label: 'Isochronic tones', url: 'https://biosyncare.com/isochronic-tones' },
      { label: 'Guided breathing', url: 'https://biosyncare.com/guided-breathing' },
      { label: 'Binaural, monaural and isochronic compared', url: 'https://biosyncare.com/binaural-beats-vs-monaural-beats-vs-isochronic-tones' },
    ],
  },
]

/** The reported profile for an implementation IRI, or null. */
export function reportedProfile(implementationIri) {
  return PRODUCT_PROFILES.find(profile => profile.implementation === implementationIri) ?? null
}

/** Every SSTIM or framework term a profile maps to, once each. */
export function mappedTerms(profile) {
  if (!profile) return []
  return [...new Set([
    ...profile.modalities.map(item => item.term),
    ...profile.techniques.map(item => item.term),
    ...profile.capabilities.map(item => item.term),
  ].filter(Boolean))]
}
