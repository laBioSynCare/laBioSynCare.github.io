import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parseTurtle, resolveProfile, validate } from '../../../../packages/sstim-js/src/index.js'
import { GITHUB_URL } from '../../../ui/externalLinks.js'
import { RELEASE_VERSION as release } from '../../../ui/entrance/releaseMetadata.js'

const manifest = resolve('static', 'ontology', release, 'manifest.json')
const coreFile = '01-stimulus-core.ttl'
const plusFile = '02-stimulus-core-plus.ttl'

export async function load() {
  const [core, plus, coreClosure, plusClosure] = await Promise.all([
    readFile(resolve('examples', coreFile), 'utf8'),
    readFile(resolve('examples', plusFile), 'utf8'),
    resolveProfile('core', { manifest }),
    resolveProfile('core-plus', { manifest }),
  ])

  const coreData = parseTurtle(core)
  const plusData = parseTurtle(plus)
  const [basic, extended, mismatch] = await Promise.all([
    validate(coreData, { closure: coreClosure }),
    validate(plusData, { closure: plusClosure }),
    validate(plusData, { closure: coreClosure }),
  ])

  if ([basic, extended, mismatch].some(report => report.version !== release || report.partial) ||
      !basic.ok || !extended.ok || !mismatch.conforms || mismatch.undefined.length !== 2 || mismatch.minted.length) {
    throw new Error('The manual examples no longer demonstrate the Core and Core Plus profile boundary')
  }

  return {
    release,
    documents: [
      { title: 'Signal and channels', turtle: core, source: `${GITHUB_URL}/blob/v${release}/examples/${coreFile}` },
      { title: 'Signal, channels and levels', turtle: plus, source: `${GITHUB_URL}/blob/v${release}/examples/${plusFile}` },
    ],
    results: [
      { document: 0, profile: 'Core', report: { ...basic, ok: basic.ok } },
      { document: 1, profile: 'Core', report: { ...mismatch, ok: mismatch.ok } },
      { document: 1, profile: 'Core Plus', report: { ...extended, ok: extended.ok } },
    ],
  }
}
