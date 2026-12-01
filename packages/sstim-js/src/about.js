// Who is behind SSTIM and this client: what `sstim about` prints. The
// Community Group comes first and the sponsor last, as everywhere SSTIM says
// who is behind it, and it is shown only when someone asks.

export const CONCEPT_DOI = '10.5281/zenodo.21286974'

/** The project, how to cite it, and who supports it. */
export function about (version, what = 'the JavaScript client for SSTIM') {
  return [
    `@sstim/core ${version}: ${what}, the Sensory Stimulation Vocabulary.`,
    '',
    'SSTIM is developed through the W3C Sensory Stimulation Vocabulary Community',
    'Group (https://www.w3.org/community/sstim/). Community Group work is not a W3C',
    'Recommendation.',
    '',
    '  Namespace   https://w3id.org/sstim',
    `  Cite        https://doi.org/${CONCEPT_DOI} (all releases)`,
    '  Source      https://github.com/w3c-cg/sstim',
    '  Licences    Apache-2.0 for this client; SSTIM itself is CC BY 4.0',
    '',
    'Development of SSTIM and SSTIM Workbench is supported by BioSynCare',
    '(https://biosyncare.com); this implies no W3C endorsement of BioSynCare.'
  ].join('\n')
}
