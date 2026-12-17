import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

import { parseTurtle, validate } from '../packages/sstim-js/src/index.js'

// The ChatGPT plugin as OpenAI receives it: plugins/chatgpt-remote/ without its
// README. OpenAI sees only these files, so they are held here to the server
// they describe and to SSTIM's own contracts before anyone uploads them.
const root = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const plugin = JSON.parse(read('plugins/chatgpt-remote/plugin.json'))
const mcp = JSON.parse(read('plugins/chatgpt-remote/mcp.json'))
const skill = read('plugins/chatgpt-remote/skills/sstim-sensory-reference/SKILL.md')
const hosted = read('services/sstim-mcp-remote/netlify/functions/mcp.mjs')
// A tool behind a switch that is off is not on the public endpoint (ADR 0076),
// so it is not among the tools the uploaded plugin may name. Switching
// DIRECTORY_TOOL_LIVE changes the list below, which fails until the plugin is
// updated with it.
const directoryLive = /export const DIRECTORY_TOOL_LIVE = true\b/.test(hosted)
const offered = directoryLive ? hosted : hosted.slice(0, hosted.indexOf('if (directoryTool)'))
const hostedTools = [...offered.matchAll(/register\(server, '(sstim_[a-z_]+)'/g)].map(m => m[1])
const openai = plugin.extensions['com.openai']
const MANIFEST = new URL('static/ontology/0.21.0/manifest.json', root).pathname

describe('the ChatGPT plugin', () => {
  it('points at the hosted server and names only the tools it registers', () => {
    expect(mcp.mcpServers.sstim.url).toBe('https://sstim-mcp.netlify.app/mcp')
    expect(hostedTools).toEqual([
      'sstim_list_releases', 'sstim_search_concepts', 'sstim_get_concept', 'sstim_prepare_feedback',
      'sstim_search_directory',
    ])
    // The listing's version moves with the tools it describes (0.3.0 added
    // directory search, ADR 0076).
    expect(directoryLive).toBe(true)
    expect(plugin.version).toBe('0.3.0')
    const named = new Set([...skill.matchAll(/\bsstim_[a-z_]+\b/g)].map(m => m[0]))
    expect(named.size).toBeGreaterThan(0)
    for (const name of named) expect(hostedTools, name).toContain(name)
    for (const testCase of openai.review.test_cases.positive) {
      for (const name of testCase.tools_triggered.split(/,\s*/)) expect(hostedTools, name).toContain(name)
    }
  })

  it('carries the five positive and three negative review cases the listing was built with', () => {
    expect(openai.review.test_cases.positive).toHaveLength(5)
    expect(openai.review.test_cases.negative).toHaveLength(3)
    expect(openai.interface.defaultPrompt.length).toBeGreaterThan(0)
  })

  it('fits the directory presentation and translation limits', () => {
    const listing = openai.interface
    expect(listing.displayName.length).toBeLessThanOrEqual(30)
    expect(listing.shortDescription.length).toBeLessThanOrEqual(30)
    expect(listing.longDescription.length).toBeLessThanOrEqual(4000)
    expect(listing.defaultPrompt.length).toBeLessThanOrEqual(3)
    expect(new Set(listing.defaultPrompt).size).toBe(listing.defaultPrompt.length)
    for (const prompt of listing.defaultPrompt) expect(prompt.length).toBeLessThanOrEqual(128)
    for (const locale of ['pt-BR', 'es-ES', 'it-IT']) {
      const { subtitle, description } = openai.publication.translations[locale]
      expect(subtitle.trim()).toBeTruthy()
      expect(subtitle.length).toBeLessThanOrEqual(30)
      expect(subtitle).not.toContain('\n')
      expect(description.trim()).toBeTruthy()
      expect(description.length).toBeLessThanOrEqual(4000)
    }
  })

  it('teaches a stimulus description that the Core profile accepts', async () => {
    // The skill's template is what ChatGPT starts from when it drafts SSTIM
    // for a user, so it is validated as the user would validate the result.
    const turtle = skill.match(/```turtle\n([\s\S]*?)```/)?.[1]
    expect(turtle).toBeTruthy()
    const report = await validate(parseTurtle(turtle), { profile: 'core', manifest: MANIFEST })
    expect(report.ok, String(report)).toBe(true)
  })

  it('credits BioSynCare in the listing, after the Community Group, and never where the model reads', () => {
    const listing = openai.interface.longDescription
    expect(listing.indexOf('Community Group')).toBeGreaterThan(-1)
    expect(listing.indexOf('Community Group')).toBeLessThan(listing.indexOf('BioSynCare'))
    expect(listing).toContain('this implies no W3C endorsement of BioSynCare')
    // The skill and the tool descriptions are model context: a sponsor named
    // there would surface in answers, which OpenAI's guidelines and SSTIM's own
    // rule both keep out.
    expect(skill).not.toMatch(/BioSynCare/i)
    expect(hosted).not.toMatch(/BioSynCare/i)
  })
})
