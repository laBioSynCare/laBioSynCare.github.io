import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createConceptClient } from '@sstim/mcp/client'

test('the installed stdio server reports its package version', () => {
  const server = fileURLToPath(new URL('../server.mjs', import.meta.url))
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const version = execFileSync(process.execPath, [server, '--version'], { encoding: 'utf8' }).trim()
  assert.equal(version, packageJson.version)
})

test('discover and search a pinned catalogue through the public MCP client import', async () => {
  const release = '0.21.0'
  const path = `releases/${release}/index.json`
  const client = createConceptClient({
    fetchImpl: async (url) => {
      if (url.pathname === '/sstim/api/v1/index.json') {
        return Response.json({
          model: 'sstim-concept-reference-discovery-v1',
          latestRelease: release,
          releases: [{ version: release, count: 1, path }],
        })
      }
      assert.equal(url.pathname, `/sstim/api/v1/${path}`)
      return Response.json({
        model: 'sstim-concept-reference-v1',
        release,
        terms: [{
          iri: 'https://example.org/alpha', curie: 'example:alpha', label: 'Alpha', kind: 'concept',
          path: 'terms/example.json',
        }],
      })
    },
  })

  assert.equal((await client.listReleases()).latestRelease, release)
  const { results, totalMatches } = await client.searchConcepts({ query: 'alpha', release })
  assert.equal(totalMatches, 1)
  assert.equal(results[0].curie, 'example:alpha')
  assert.equal(new URL(results[0].detailUrl).pathname, `/sstim/api/v1/releases/${release}/terms/example.json`)
})
