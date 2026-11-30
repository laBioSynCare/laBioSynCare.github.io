import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { draftLinkForText, PUBLIC_GRAPH_PAGE } from './draft-link.mjs'
import { decodeDraftLink, MAX_DRAFT_LINK_CHARS, readDraftFile, readDraftLinkFrom } from '../src/ui/graph/draftLink.js'

const FILE = `# title: Add auditory chirp stimulation
# why: SSTIM has click trains but no chirps.
# select: sstim-v:techAuditoryChirp
@prefix sstim-v: <https://w3id.org/sstim/vocab#> .
@prefix skos: <http://www.w3.org/2004/02/skos/core#> .

sstim-v:techAuditoryChirp a skos:Concept ;
    skos:prefLabel "Auditory chirp stimulation"@en ;
    skos:related sstim-v:techClickTrain .
`

describe('draft-link', () => {
  it('makes a public Graph Navigator link that opens as exactly the file', async () => {
    const result = await draftLinkForText(FILE)
    expect(result).toMatchObject({ ok: true, statements: 3, warnings: [] })
    expect(result.url.startsWith(`${PUBLIC_GRAPH_PAGE}#draft=1.`)).toBe(true)
    expect(result.chars).toBeLessThanOrEqual(MAX_DRAFT_LINK_CHARS)
    expect(await decodeDraftLink(readDraftLinkFrom(result.url))).toEqual(readDraftFile(FILE))
  })

  it('opens on another page when asked, and only an http(s) one', async () => {
    const local = await draftLinkForText(FILE, 'http://127.0.0.1:4173/graph/#sstim:Stimulus')
    expect(local.url.startsWith('http://127.0.0.1:4173/graph/#draft=1.')).toBe(true)
    expect(await draftLinkForText(FILE, 'javascript:alert(1)')).toMatchObject({ ok: false, reason: 'page' })
    expect(await draftLinkForText(FILE, 'graph/')).toMatchObject({ ok: false, reason: 'page' })
  })

  it('refuses what the navigator could not open, saying why', async () => {
    const broken = await draftLinkForText('# title: Broken\nsstim-v:x a skos:Concept .')
    expect(broken).toMatchObject({ ok: false, reason: 'unreadable' })
    expect(broken.message).toMatch(/could not be read/)
    expect(await draftLinkForText('# title: Header only\n')).toMatchObject({ ok: false, reason: 'empty' })
    expect(await draftLinkForText('# title: Comments only\n# a comment\n')).toMatchObject({ ok: false, reason: 'empty' })
  })

  it('refuses a proposal too large for a link instead of truncating it', async () => {
    let seed = 11
    let noise = ''
    for (let i = 0; i < 30_000; i += 1) {
      seed = (seed * 1103515245 + 12345) % 2147483648
      noise += String.fromCharCode(97 + (seed % 26))
    }
    const result = await draftLinkForText(`<https://a.example/b> <https://a.example/c> "${noise}" .`)
    expect(result).toMatchObject({ ok: false, reason: 'too-large' })
    expect(result.message).toMatch(/Attach the file instead/)
  })

  it('warns about what the navigator would leave out or not open', async () => {
    const result = await draftLinkForText(`# select: sstim-v:techElsewhere
@prefix sstim-v: <https://w3id.org/sstim/vocab#> .
<urn:example:thing> <https://a.example/p> sstim-v:techClickTrain .
sstim-v:techNew <https://a.example/p> "x" .`)
    expect(result.ok).toBe(true)
    expect(result.warnings).toHaveLength(2)
    expect(result.warnings[0]).toMatch(/urn:example:thing/)
    expect(result.warnings[1]).toMatch(/select: sstim-v:techElsewhere/)
  })

  it('runs as a command: the link on stdout, a failure as an exit code', () => {
    const script = fileURLToPath(new URL('./draft-link.mjs', import.meta.url))
    const dir = mkdtempSync(join(tmpdir(), 'draft-link-'))
    try {
      writeFileSync(join(dir, 'ok.ttl'), FILE)
      writeFileSync(join(dir, 'broken.ttl'), 'not turtle at all')
      const ok = spawnSync(process.execPath, [script, join(dir, 'ok.ttl')], { encoding: 'utf8' })
      expect(ok.status).toBe(0)
      expect(ok.stdout.trim().startsWith(`${PUBLIC_GRAPH_PAGE}#draft=1.`)).toBe(true)
      const broken = spawnSync(process.execPath, [script, join(dir, 'broken.ttl')], { encoding: 'utf8' })
      expect(broken.status).toBe(1)
      expect(broken.stdout).toBe('')
      expect(spawnSync(process.execPath, [script], { encoding: 'utf8' }).status).toBe(2)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
