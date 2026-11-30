#!/usr/bin/env node
// Turn a proposal file into a Graph Navigator link, `…/graph/#draft=…`.
//
// The file is the draft format src/ui/graph/draftLink.js reads: optional
// `# title:`, `# why:`, `# select:` and `# depth:` lines at the top, then plain
// Turtle. The Turtle is parsed here under the navigator's own limits
// (draftOverlay.js), so a proposal that would not open is refused now, with the
// reason, instead of reaching its reader as an error. Nothing is sent anywhere:
// the link carries the proposal in its fragment.
//
// Usage:
//   node scripts/draft-link.mjs <proposal.ttl> [--page <Graph Navigator URL>]
//
// Prints the link on stdout, and its size and any warnings on stderr. --page
// defaults to the public Graph Navigator; a local one
// (http://127.0.0.1:4173/graph/) previews against a dev server. A proposal too
// large for a link is refused with its size: attach the file instead.

import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { buildDraftLink, decodeDraftLink, readDraftFile, readDraftLinkFrom } from '../src/ui/graph/draftLink.js'
import { expandIri, parseDraft } from '../src/ui/graph/draftOverlay.js'

export const PUBLIC_GRAPH_PAGE = 'https://w3c-cg.github.io/sstim/graph/'

const WEB_IRI = /^https?:\/\//i
const USAGE = 'usage: draft-link.mjs <proposal.ttl> [--page <Graph Navigator URL>]'

/**
 * The link for a proposal file's text, or why there is none.
 *
 * @param {string} text the file
 * @param {string} [page] the Graph Navigator page the link opens
 * @returns {Promise<{ ok: true, url: string, chars: number, statements: number, warnings: string[] }
 *   | { ok: false, reason: 'page' | 'empty' | 'unreadable' | 'too-large', message: string }>}
 */
export async function draftLinkForText(text, page = PUBLIC_GRAPH_PAGE) {
  let pageUrl
  try {
    pageUrl = new URL(page)
  } catch {
    pageUrl = null
  }
  if (!pageUrl || !/^https?:$/.test(pageUrl.protocol)) {
    return { ok: false, reason: 'page', message: `--page must be an http(s) URL, not ${JSON.stringify(page)}.` }
  }

  const draft = readDraftFile(text)
  let quads = []
  if (draft.turtle) {
    try {
      ({ quads } = parseDraft(draft.turtle))
    } catch (error) {
      return { ok: false, reason: 'unreadable', message: error.message }
    }
  }
  if (!quads.length) {
    return { ok: false, reason: 'empty', message: 'The file states nothing after its header.' }
  }

  // What the navigator would silently leave out is better said now.
  const warnings = []
  const subjects = new Set(quads.filter((q) => q.subject.termType === 'NamedNode').map((q) => q.subject.value))
  const undrawn = [...subjects].filter((iri) => !WEB_IRI.test(iri))
  if (undrawn.length) {
    warnings.push(`only http(s) IRIs are drawn, so these will not be: ${undrawn.join(', ')}`)
  }
  if (draft.select && !subjects.has(expandIri(draft.select))) {
    warnings.push(`# select: ${draft.select} is not the subject of any statement here, so the first new entry opens instead`)
  }

  const link = await buildDraftLink(draft, pageUrl.href)
  if (!link.ok) {
    return {
      ok: false,
      reason: 'too-large',
      message: `The link would be ${link.chars} characters, and a link carries at most ${link.limit}. Attach the file instead.`,
    }
  }
  // The link has to open as exactly what was written.
  const opened = await decodeDraftLink(readDraftLinkFrom(link.url))
  if (JSON.stringify(opened) !== JSON.stringify(draft)) {
    throw new Error('the link does not open as the file it was made from')
  }
  return { ok: true, url: link.url, chars: link.chars, statements: quads.length, warnings }
}

async function main(argv) {
  const args = [...argv]
  let page = PUBLIC_GRAPH_PAGE
  const at = args.indexOf('--page')
  if (at !== -1) {
    page = args[at + 1]
    args.splice(at, 2)
  }
  if (args.length !== 1 || !page) {
    console.error(USAGE)
    return 2
  }
  const result = await draftLinkForText(await readFile(args[0], 'utf8'), page)
  for (const warning of result.warnings ?? []) console.error(`draft-link: warning: ${warning}`)
  if (!result.ok) {
    console.error(`draft-link: ${result.message}`)
    return 1
  }
  console.error(`draft-link: ${result.statements} statements in a ${result.chars}-character link`)
  console.log(result.url)
  return 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code
  }, (error) => {
    console.error(`draft-link: ${error.message}`)
    process.exitCode = 1
  })
}
