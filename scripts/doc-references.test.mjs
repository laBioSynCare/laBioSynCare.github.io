import { describe, expect, it } from 'vitest'
import {
  anchors, brokenReferences, missingPaths, publishedVersions, registeredTools, slug, staleInstalls, wrongToolCount,
} from './doc-references.mjs'

const known = {
  targets: new Set(['validate', 'w3id-live']),
  scripts: new Set(['dev']),
  textOf: (file) => (file === 'docs/B.md' ? '# Two words\n\n## Again\n\n## Again\n' : null),
}
const messages = (file, text) => brokenReferences(file, text, known).map(([line, message]) => `${line}: ${message}`)

describe('what a document names', () => {
  it('gives headings the fragments GitHub gives them', () => {
    expect(slug('`make push`: both *remotes*, or [none](x.md)')).toBe('make-push-both-remotes-or-none')
    expect(slug('Mudança de fase')).toBe('mudança-de-fase')
    expect([...anchors('# A\n```\n# not one\n```\n# A\n<a id="own"></a>')]).toEqual(['a', 'a-1', 'own'])
  })

  it('reports a heading that is not there and accepts one that is', () => {
    expect(messages('docs/A.md', '[ok](B.md#again-1) [ok](#here)\n# Here')).toEqual([])
    expect(messages('docs/A.md', 'x\n[bad](B.md#again-2)')).toEqual(['2: no heading for #again-2 in docs/B.md'])
  })

  it('reports an unknown make target or npm script, in code only and not in archives', () => {
    expect(messages('docs/A.md', 'Run `make validate`, or make sure.\n```\nmake w3id-live\nnpm run dev\n```')).toEqual([])
    expect(messages('docs/A.md', 'Run `make gone`.\n```\nmake lost\n```\nnpm run never')).toEqual([
      '1: the Makefile has no target gone', '3: the Makefile has no target lost', '5: package.json has no script never'])
    expect(messages('CHANGELOG.md', 'Added `make gone`.')).toEqual([])
  })

  it('reports a link broken across two lines', () => {
    expect(messages('docs/A.md', 'see [the\nguide](B.md)')).toEqual([])
    expect(messages('docs/A.md', 'see [the guide]\n(B.md)')).toHaveLength(1)
  })

  it('reports a path nothing tracked matches, and an exception no longer needed', () => {
    const tree = { files: new Set(['src/a.js', 'docs/B.md']), folders: new Set(['src', 'docs']) }
    expect(missingPaths('docs/A.md', '`src/a.js:12` `src/` `../src/a.js` `src/<name>.js`', tree, {})).toEqual([])
    expect(missingPaths('docs/A.md', '`src/gone.js`', tree, {})).toEqual([[1, 'no tracked file or folder src/gone.js']])
    expect(missingPaths('docs/A.md', '`src/gone.js`', tree, { 'src/gone.js': 'planned' })).toEqual([])
    expect(missingPaths('docs/A.md', 'nothing', tree, { 'src/gone.js': 'planned' })).toHaveLength(1)
  })
})

describe('what a document says about the packages', () => {
  const published = publishedVersions('| `@sstim/mcp` | 0.4.0 | x |\n| `@sstim/mcp` | 0.4.2 | y |\n| `@sstim/core` | 0.3.2 | z |')

  it('takes the last row of each package as the published version', () => {
    expect(published).toEqual({ '@sstim/mcp': '0.4.2', '@sstim/core': '0.3.2' })
  })

  it('reports an old version a reader would copy, not one a record mentions', () => {
    for (const line of ['npx --yes @sstim/mcp@0.4.0', '"args": ["--yes", "@sstim/mcp@0.4.0"]', 'npm install @sstim/core@0.3.0',
      '**`@sstim/mcp@0.4.0` is published on npm.**']) {
      expect(staleInstalls('README.md', line, published), line).toHaveLength(1)
      expect(staleInstalls('README.md', line.replace('0.4.0', '0.4.2').replace('0.3.0', '0.3.2'), published)).toEqual([])
    }
    expect(staleInstalls('README.md', 'On 1 December `@sstim/mcp@0.4.0` was staged.', published)).toEqual([])
  })

  it('reports a wrong or reworded count of tools', () => {
    expect(wrongToolCount('It has ten tools.', /has (\w+) tools/, 10)).toBeNull()
    expect(wrongToolCount('It has eight tools.', /has (\w+) tools/, 10)).toBe('says eight tools; the server lists 10')
    expect(wrongToolCount('It offers tools.', /has (\w+) tools/, 10)).toContain('gone or reworded')
    expect(registeredTools("register(server, 'sstim_a', x)\nregister(server, 'sstim_b', y)").size).toBe(2)
  })
})
