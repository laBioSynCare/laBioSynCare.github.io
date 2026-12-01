// Find SSTIM terms by what they mean, and read one in full.
//
//     npm install @sstim/core
//     node find-terms.mjs
//
// Search ranks a term whose name or label matches your words above one whose
// definition only mentions them. explain() takes an IRI, a CURIE, a label or a
// notation, and returns the term in every language SSTIM labels it in.

import { pathToFileURL } from 'node:url'
import { explain, formatMatch, formatTerm, search } from '@sstim/core'

// `where` goes to search and explain: `release` pins one, and the tests pass
// `api` and `fetch` to read a local copy instead of the network.
export async function main (where = {}) {
  console.log('Terms about 40 Hz:')
  for (const match of await search('40 Hz', { limit: 5, ...where })) console.log(' ', formatMatch(match))

  console.log()
  const term = await explain('gamma-40', where)
  console.log(formatTerm(term))
  return term
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
