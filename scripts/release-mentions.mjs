// Every place that means "the current release" gets it from the release data.
//
// A site page imports RELEASE_VERSION from src/ui/entrance/releaseMetadata.js.
// A document on GitHub cannot, so RELEASE_MENTIONS lists the phrases in which one
// means the current release. Cutting a release writes the new number into each
// (release-prepare.mjs), and `make truth-audit` fails when one falls behind.
//
// Both halves exist because a number typed by hand waits for someone to remember
// it. The Community Group report called 0.17.0 the current release while five
// later ones came out, and the manual told readers to use 0.21.0 after 0.22.0.

import { readFileSync, writeFileSync } from 'node:fs'

// X.Y.Z stands for the release and YYYY-MM-DD for its date. Copy the phrase from
// the document, long enough to occur once. A release named for its own sake (a
// history, a measurement, a comparison of two releases) does not belong here.
export const RELEASE_MENTIONS = {
  'ROADMAP.md': ['latest release is X.Y.Z,'],
  'docs/ADOPTING_SSTIM.md': [
    'curl -sL -O "https://w3id.org/sstim/X.Y.Z/$f"',
    'profile core at https://w3id.org/sstim/X.Y.Z',
  ],
  'docs/manual/README.md': [
    '/w3c-cg/sstim/vX.Y.Z/examples/01-stimulus-core.ttl',
    '\nsstim validate stimulus.ttl --profile core --version X.Y.Z',
    'npx sstim validate stimulus.ttl --profile core --version X.Y.Z',
    'sstim example --version X.Y.Z',
  ],
  'docs/manual/MCP_COOKBOOK.md': [
    'the Alpha entry list in SSTIM X.Y.Z?',
    'only use SSTIM version X.Y.Z.',
    'sstim validate dataset.ttl --profile full --version X.Y.Z',
  ],
  'docs/ecosystem/IMPLEMENTATION_CANDIDATE_CHECK.md': [
    'The Full profile of X.Y.Z, the current release,',
    'sstim validate candidate.ttl --profile full --version X.Y.Z',
  ],
  'docs/ontology/CURRENT_STATE.md': [
    '| What can be cited? | `X.Y.Z`, released YYYY-MM-DD |',
    'The frozen [`X.Y.Z/`](../../static/ontology/X.Y.Z/) directory',
    'Use the immutable `X.Y.Z` profile',
  ],
}

// The published examples record a validation run against a frozen profile.
// Each glossary links to that same snapshot for every term in its graph.
const methodsValidation = (profile) => [
  `passed the SSTIM ${profile} profile for release 0.22.0.`,
  'SSTIM 0.22.0 · term identifiers and release records',
  `SSTIM 0.22.0 · ${profile} · Metadata only`,
  /https:\/\/w3c-cg\.github\.io\/sstim\/api\/v1\/releases\/0\.22\.0\/terms\/[a-f0-9]{64}\.json">0\.22\.0 record<\/a>/g,
]

// The only release numbers typed into the site's own source, each for a reason
// that a newer release does not change.
export const TYPED_ON_PURPOSE = {
  'static/methods/index.html': ['SSTIM 0.22.0 · Metadata only'],
  'static/methods/touch/index.html': methodsValidation('Full'),
  'static/methods/vision/index.html': methodsValidation('Full'),
  'static/methods/sound/index.html': methodsValidation('Core'),
  // The definition of Gamma 40 Hz changed between these two releases.
  'src/ui/manual/chapters.js': [
    'explain(term, release="0.20.0")',
    'explain(term, release="0.21.0")',
    'in release 0.20.0 and 0.21.0.',
    'from SSTIM v0.20.0 and v0.21.0.',
  ],
  // What the archive held on the day the sentence gives.
  'src/routes/ecosystem/integration/+page.svelte': ['On 20 September it held a 0.16.0 development snapshot'],
  // The frozen manifests that keep the first address alive.
  'src/config/publicationOrigins.js': ['release manifests (0.13.0 to 0.16.0)'],
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const fill = (phrase, { version, date }) => phrase.replaceAll('X.Y.Z', version).replaceAll('YYYY-MM-DD', date)
const pattern = (phrase) => new RegExp(
  escape(phrase).replaceAll('X\\.Y\\.Z', '\\d+\\.\\d+\\.\\d+').replaceAll('YYYY-MM-DD', '\\d{4}-\\d{2}-\\d{2}'),
  'g',
)

/** One document brought to the release, with each phrase that was behind or is gone. */
export function syncMentions(text, phrases, release) {
  const behind = []
  const missing = []
  let synced = text
  for (const phrase of phrases) {
    const found = text.match(pattern(phrase)) ?? []
    if (found.length !== 1) {
      missing.push(`expected once, found ${found.length} times: ${JSON.stringify(phrase)}`)
    } else if (found[0] !== fill(phrase, release)) {
      behind.push(found[0].trim())
      synced = synced.replace(found[0], () => fill(phrase, release))
    }
  }
  return { text: synced, behind, missing }
}

/** Release numbers typed into a page that should have read the current one. */
export function typedReleases(text, allowed = []) {
  const rest = allowed.reduce((left, phrase) => left.replace(phrase, ''), text)
  // Two-digit minors: SSTIM is past 0.10, and npm and PyPI versions are below it.
  return rest.match(/(?<![\d.])0\.\d{2,}\.\d+(?![\d.]*\d)/g) ?? []
}

/** Write the release into every listed document. A phrase that is gone stops the release. */
export function writeReleaseMentions(release, root = '.') {
  const written = []
  for (const [file, phrases] of Object.entries(RELEASE_MENTIONS)) {
    const path = `${root}/${file}`
    const { text, behind, missing } = syncMentions(readFileSync(path, 'utf8'), phrases, release)
    if (missing.length > 0) throw new Error(`${file}: ${missing.join('; ')}. Update scripts/release-mentions.mjs`)
    if (behind.length === 0) continue
    writeFileSync(path, text, 'utf8')
    written.push(file)
  }
  return written
}
