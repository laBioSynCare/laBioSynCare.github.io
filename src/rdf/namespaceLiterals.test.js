// SSTIM's addresses are written in one place, src/rdf/namespaces.js
// (CLAUDE.md §5.1). A second copy drifts unseen: a query with a stale base
// returns no rows rather than an error. This reads the application's sources
// and fails on a new quoted SSTIM address anywhere else.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = resolve(import.meta.dirname, '..')
const LITERAL = /(['"`])(https:\/\/w3id\.org\/sstim[^'"`\s]*)/g

// Each exception is a decision, with its reason. An entry that no longer
// matches anything fails too, so the list cannot outlive its reasons.
const ALLOWED = {
  'portability/patchProjection.js': {
    literals: ['https://w3id.org/sstim#'],
    reason: 'loads without the namespace map, so the conformance harness can run it alone',
  },
  'ui/entrance/releaseMetadata.js': {
    literals: ['https://w3id.org/sstim'],
    reason: 'read by truth-audit with a line-anchored pattern, and kept free of the RDF library',
  },
  'ui/manual/discoveryChapters.js': {
    literals: ['https://w3id.org/sstim', 'https://w3id.org/sstim/manifest'],
    reason: 'links a reader follows',
  },
  'routes/ecosystem/integration/+page.svelte': {
    literals: ['https://w3id.org/sstim/implementation/biosyncare'],
    reason: 'an address shown to the reader as an example',
  },
}

function sources(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return entry.name === 'fixtures' ? [] : sources(path)
    return /\.(js|mjs|svelte)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [path] : []
  })
}

/** Quoted SSTIM addresses in code: not comments, SPARQL prefixes, or markup a reader sees. */
export function namespaceLiterals(text) {
  return text.split('\n').flatMap((line) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line) || /\bPREFIX\b/.test(line)) return []
    return [...line.matchAll(LITERAL)]
      .filter(match => !/\b(href|content|placeholder)=$/.test(line.slice(0, match.index)))
      .map(match => match[2])
  })
}

describe('SSTIM addresses outside namespaces.js', () => {
  const found = Object.fromEntries(sources(SRC)
    .map(path => [relative(SRC, path).replaceAll('\\', '/'), namespaceLiterals(readFileSync(path, 'utf8'))])
    .filter(([path, literals]) => path !== 'rdf/namespaces.js' && literals.length))

  it('are only the listed exceptions', () => {
    const unexpected = Object.entries(found).flatMap(([path, literals]) => literals
      .filter(literal => !ALLOWED[path]?.literals.includes(literal))
      .map(literal => `${path}: ${literal}`))
    expect(unexpected, 'import the address from src/rdf/namespaces.js').toEqual([])
  })

  it('lists no exception that is gone', () => {
    const stale = Object.entries(ALLOWED).flatMap(([path, { literals }]) => literals
      .filter(literal => !found[path]?.includes(literal))
      .map(literal => `${path}: ${literal}`))
    expect(stale).toEqual([])
  })

  it('sees a literal in code and ignores one in a comment, a prefix or a link', () => {
    expect(namespaceLiterals("const A = 'https://w3id.org/sstim/vocab#'")).toEqual(['https://w3id.org/sstim/vocab#'])
    expect(namespaceLiterals("// 'https://w3id.org/sstim#'\nPREFIX x: \"https://w3id.org/sstim#\"\n<a href=\"https://w3id.org/sstim\">")).toEqual([])
  })
})
