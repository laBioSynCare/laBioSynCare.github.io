import { describe, expect, it } from 'vitest'
import {
  buildDraftLink,
  decodeDraftLink,
  draftFileText,
  encodeDraftLink,
  MAX_DRAFT_BYTES,
  MAX_DRAFT_LINK_CHARS,
  readDraftFile,
  readDraftLinkFrom,
} from './draftLink.js'

const FILE = `# title: Add paced breathing
# why: SSTIM has a respiratory-cue medium
# why: but no technique.
# select: sstim-v:techPacedBreathing
# depth: 2
@prefix sstim-v: <https://w3id.org/sstim/vocab#> .
# An ordinary comment is part of the Turtle, not the header.
sstim-v:techPacedBreathing a <http://www.w3.org/2004/02/skos/core#Concept> .
`

function toBase64Url(bytes) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

describe('readDraftFile', () => {
  it('reads the header and leaves plain Turtle behind', () => {
    const draft = readDraftFile(FILE)
    expect(draft.title).toBe('Add paced breathing')
    expect(draft.why).toBe('SSTIM has a respiratory-cue medium but no technique.')
    expect(draft.select).toBe('sstim-v:techPacedBreathing')
    expect(draft.depth).toBe(2)
    expect(draft.turtle.startsWith('@prefix sstim-v:')).toBe(true)
    expect(draft.turtle).toContain('# An ordinary comment is part of the Turtle')
  })

  it('gives back the file it read', () => {
    const draft = readDraftFile(FILE)
    expect(readDraftFile(draftFileText(draft))).toEqual(draft)
  })

  it('ignores a depth the navigator does not draw', () => {
    expect(readDraftFile('# depth: 7\n<https://a.example/b> <https://a.example/c> "d" .').depth).toBeNull()
  })
})

describe('draft links', () => {
  it('round-trip exactly, and only the draft is read from the fragment', async () => {
    const draft = readDraftFile(FILE)
    const link = await buildDraftLink(draft, 'https://example.org/sstim/graph/?zoom=2#Neurostimulation')
    expect(link.ok).toBe(true)
    expect(link.url.startsWith('https://example.org/sstim/graph/?zoom=2#draft=1.')).toBe(true)
    expect(await decodeDraftLink(readDraftLinkFrom(link.url))).toEqual(draft)
  })

  it('refuses an empty draft and reports one too large for a link instead of truncating it', async () => {
    expect(await encodeDraftLink({ turtle: '   ' })).toEqual({ ok: false, reason: 'empty' })
    // Text that does not compress: a link cannot carry it.
    let seed = 7
    let noise = ''
    for (let i = 0; i < 30_000; i += 1) {
      seed = (seed * 1103515245 + 12345) % 2147483648
      noise += String.fromCharCode(33 + (seed % 90))
    }
    const result = await encodeDraftLink({ turtle: `<https://a.example/b> <https://a.example/c> "${noise}" .` })
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('too-large')
    expect(result.limit).toBe(MAX_DRAFT_LINK_CHARS)
  })

  it('rejects a newer format, damage and truncation with a message for a person', async () => {
    const { value } = await encodeDraftLink(readDraftFile(FILE))
    await expect(decodeDraftLink('2.abc')).rejects.toThrow(/newer version/)
    await expect(decodeDraftLink('1.not base64!')).rejects.toThrow(/damaged or incomplete/)
    await expect(decodeDraftLink(value.slice(0, -12))).rejects.toThrow(/damaged|altered|cut short/)
    await expect(decodeDraftLink('')).rejects.toThrow(/carries no proposal/)
  })

  it('refuses a long or strange link without repeating it back', async () => {
    const huge = `${'7'.repeat(MAX_DRAFT_LINK_CHARS * 5)}.abc`
    await expect(decodeDraftLink(huge)).rejects.toThrow(/^This proposal link is too long to read\.$/)
    await expect(decodeDraftLink('<b>hi</b>.abc')).rejects.toThrow(/^This is not a proposal link\.$/)
  })

  it('stops a decompression bomb at the cap', async () => {
    const stream = new Blob(['0'.repeat(MAX_DRAFT_BYTES * 4)]).stream()
      .pipeThrough(new CompressionStream('deflate-raw'))
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
    await expect(decodeDraftLink(`1.${toBase64Url(bytes)}`)).rejects.toThrow(/more data than a proposal/)
  })

  it('reads a draft fragment and nothing else', () => {
    expect(readDraftLinkFrom('#draft=1.abc')).toBe('1.abc')
    expect(readDraftLinkFrom('https://example.org/graph/#draft=1.abc')).toBe('1.abc')
    expect(readDraftLinkFrom('#Neurostimulation')).toBeNull()
    expect(readDraftLinkFrom('#sstim-v:draft')).toBeNull()
    expect(readDraftLinkFrom('https://example.org/graph/')).toBeNull()
    expect(readDraftLinkFrom('')).toBeNull()
  })
})
