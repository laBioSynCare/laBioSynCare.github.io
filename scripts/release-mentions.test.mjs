import { describe, expect, it } from 'vitest'
import { syncMentions, typedReleases } from './release-mentions.mjs'

const release = { version: '0.23.0', date: '2027-02-01' }

describe('documents that name the current release', () => {
  const phrases = ['| Citable | `X.Y.Z`, released YYYY-MM-DD |', 'The frozen [`X.Y.Z/`](ontology/X.Y.Z/)']
  const old = '| Citable | `0.22.0`, released 2026-12-24 |\nThe frozen [`0.22.0/`](ontology/0.22.0/) set. Since 0.22.0, …\n'

  it('finds each phrase that fell behind and brings only those to the release', () => {
    const { text, behind, missing } = syncMentions(old, phrases, release)
    expect(behind).toHaveLength(2)
    expect(missing).toEqual([])
    expect(text).toBe('| Citable | `0.23.0`, released 2027-02-01 |\nThe frozen [`0.23.0/`](ontology/0.23.0/) set. Since 0.22.0, …\n')
    expect(syncMentions(text, phrases, release)).toEqual({ text, behind: [], missing: [] })
  })
  it('reports a phrase that was reworded or repeated instead of passing over it', () => {
    expect(syncMentions('Nothing here.', phrases, release).missing).toHaveLength(2)
    expect(syncMentions(old + old, phrases, release).missing).toHaveLength(2)
  })
})

describe('release numbers typed into a page', () => {
  it('finds one in text, a command, an address and a tag', () => {
    const page = 'SSTIM 0.21.0 lists it. sstim cache --version 0.21.0; w3id.org/sstim/0.21.0/manifest; sstim/v0.21.0/examples'
    expect(typedReleases(page)).toEqual(['0.21.0', '0.21.0', '0.21.0', '0.21.0'])
  })
  it('exempts a listed phrase once, not its number everywhere', () => {
    expect(typedReleases('before 0.20.0, after 0.21.0', ['before 0.20.0'])).toEqual(['0.21.0'])
    expect(typedReleases('before 0.20.0, before 0.20.0', ['before 0.20.0'])).toEqual(['0.20.0'])
  })
  it('leaves package versions, decimals and other numbering alone', () => {
    expect(typedReleases('@sstim/mcp@0.4.2, sstim 0.5.1, 0.25 s, 10.0.12.0, ${RELEASE_VERSION}')).toEqual([])
  })
})
