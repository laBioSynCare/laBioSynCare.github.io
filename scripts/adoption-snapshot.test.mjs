import { mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import {
  addChanges, buildReport, createFetcher, readInventory, summarizeHostedWeek, weekWindows, weekly,
} from './adoption-snapshot.mjs'

const NOW = new Date('2026-12-08T19:00:00Z') // a Tuesday: the last complete week is 2026-W49
const answer = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
  text: async () => String(body),
})

test('the window is the last complete Monday-to-Sunday UTC week, and the one before it', () => {
  expect(weekWindows(NOW)).toEqual({
    current: { week: '2026-W49', start: '2026-11-30', end: '2026-12-06' },
    previous: { week: '2026-W48', start: '2026-11-23', end: '2026-11-29' },
  })
  // On Monday the week that ended yesterday is complete; on Sunday it is not.
  expect(weekWindows(new Date('2026-12-07T00:00:00Z')).current.week).toBe('2026-W49')
  expect(weekWindows(new Date('2026-12-06T23:59:59Z')).current.week).toBe('2026-W48')
  // ISO weeks across a year boundary: 2026 has 53 of them.
  expect(weekWindows(new Date('2027-01-05T08:00:00Z')).current).toEqual({ week: '2026-W53', start: '2026-12-28', end: '2027-01-03' })
  expect(weekWindows(new Date('2027-01-12T08:00:00Z')).current.week).toBe('2027-W01')
})

test('a week the source did not cover in full is null, with what it did see beside it', () => {
  const window = { start: '2026-11-30', end: '2026-12-06' }
  const series = new Map([['2026-11-30', 5], ['2026-12-01', 2], ['2026-12-06', 1]])
  expect(weekly(series, window, { dataThrough: '2026-12-01' })).toEqual({ value: null, days_covered: 2, partial_value: 7 })
  // pypistats leaves out days without downloads: those are measured zeros.
  expect(weekly(series, window, { dataThrough: '2026-12-07', missingDayIsZero: true })).toEqual({ value: 8, days_covered: 7 })
  // Without that rule, a missing day is a gap, not a zero.
  expect(weekly(series, window, { dataThrough: '2026-12-07' }).value).toBeNull()
  expect(weekly(series, window, { dataThrough: null })).toEqual({ value: null, days_covered: 0 })
})

test('hosted usage separates listing calls from substantive tool calls, by client class', () => {
  const byDay = [
    { day: '2026-11-30', counts: [
      { method: 'initialize', tool: '-', outcome: 'ok', client: 'openai-mcp', n: 3 },
      { method: 'tools-call', tool: 'sstim_get_concept', outcome: 'ok', client: 'claude-code', n: 2 },
      { method: 'tools-call', tool: 'sstim_search_concepts', outcome: 'error', client: 'claude-code', n: 1 },
      { method: 'tools-list', tool: '-', outcome: 'ok', client: 'some-crawler', n: 40 },
      { method: 'tools-call', tool: 'sstim_search_concepts', outcome: 'ok', client: 'some-crawler', n: 4 },
      { method: 'tools-call', tool: 'sstim_get_concept', outcome: 'ok', client: 'sstim-live-smoke', n: 9 },
    ] },
  ]
  const window = { start: '2026-11-30', end: '2026-12-06' }
  const week = summarizeHostedWeek(byDay, window, { dataThrough: '2026-12-06', coveredFrom: '2026-11-29' })
  expect(week.days_covered).toBe(7)
  const { probable_people: people, automated, excluded_own_checks } = week.value
  expect(people).toMatchObject({ listing_calls: 3, tool_calls: 3, term_lookups: 2, failed_tool_calls: 1, distinct_client_names: 2 })
  expect(people.clients).toEqual([{ client: 'ChatGPT', calls: 3 }, { client: 'Claude Code', calls: 3 }])
  expect(automated).toMatchObject({ listing_calls: 40, tool_calls: 4, term_searches: 4, distinct_client_names: 1 })
  expect(automated.clients).toBeUndefined() // automated client names are never listed
  expect(excluded_own_checks).toBe(9)

  // The week before counting began is partial, not a low week.
  const before = summarizeHostedWeek(byDay, { start: '2026-11-23', end: '2026-11-29' }, { dataThrough: '2026-12-06', coveredFrom: '2026-11-29' })
  expect(before.value).toBeNull()
  expect(before.days_covered).toBe(1)
})

test('the fetcher asks each URL once per run and caches only definitive answers', async () => {
  const calls = []
  const fetchImpl = async (url) => {
    calls.push(url)
    if (url.endsWith('/limited')) return answer(429, null)
    if (url.endsWith('/missing')) return answer(404, null)
    return answer(200, { n: 1, secret: 'dropped' })
  }
  const cacheDir = mkdtempSync(join(tmpdir(), 'adoption-cache-'))
  const get = createFetcher({ cacheDir, fetchImpl })
  const reduce = ({ n }) => ({ n })
  const [a, b] = await Promise.all([get('https://x.test/ok', { reduce }), get('https://x.test/ok', { reduce })])
  expect(a).toBe(b)
  expect(a.body).toEqual({ n: 1 })
  expect((await get('https://x.test/limited')).error).toMatch(/rate limited \(HTTP 429\)/)
  expect((await get('https://x.test/missing')).http_status).toBe(404)
  expect(calls).toHaveLength(3)
  expect(readdirSync(cacheDir)).toHaveLength(2) // 200 and 404, never the 429

  // A second run in the same week reads the cache, and the 429 is asked again.
  const again = createFetcher({ cacheDir, fetchImpl })
  expect((await again('https://x.test/ok', { reduce })).from_cache).toBe(true)
  await again('https://x.test/limited')
  expect(calls).toHaveLength(4)
})

test('the inventory comes from the repository and keeps the subjects apart', () => {
  const inventory = readInventory()
  expect(inventory.python_client.name).toBe('sstim')
  expect(inventory.js_client.name).toBe('@sstim/core')
  expect(inventory.mcp_stdio).toMatchObject({ name: '@sstim/mcp', mcp_registry_name: 'io.github.w3c-cg/sstim' })
  expect(inventory.mcp_hosted).toMatchObject({ mcp_registry_name: 'io.github.w3c-cg/sstim-reference', package_registry: null })
  expect(inventory.mcp_hosted.endpoint).toMatch(/^https:\/\/.+\/mcp$/)
  expect(inventory.workbench).toMatchObject({ name: 'SSTIM Workbench', package_registry: null, github_repository: 'w3c-cg/sstim' })
  expect(inventory.vocabulary.namespace).toBe('https://w3id.org/sstim#')
})

test('with every source down, the report still builds and every measured value is null', async () => {
  const get = createFetcher({ fetchImpl: async () => { throw new Error('offline') } })
  const report = await buildReport({ now: NOW, get })
  for (const d of report.discovery.downloads) {
    expect(d.current_week.value).toBeNull()
    expect(d.error).toMatch(/unreachable/)
  }
  for (const l of report.discovery.listings) expect(l.status).toBeNull()
  expect(report.use.hosted_mcp.current_week).toBeNull()
  expect(report.use.workbench.value).toBeNull()
  expect(report.independent_adoption.citations.every((c) => c.cumulative.cited_by === null)).toBe(true)
  expect(report.independent_adoption.dependents.every((d) => d.value === null)).toBe(true)
  expect(report.independent_adoption.outside_github_activity.repositories.every((r) => r.current_week === null)).toBe(true)
})

test('outside GitHub activity is counted without carrying any account name', async () => {
  const issues = [
    { html_url: 'https://github.com/w3c-cg/sstim/issues/16', created_at: '2026-12-02T21:19:56Z', state: 'open', author_association: 'NONE', user: { login: 'outside-person-x', type: 'User' }, labels: [] },
    { html_url: 'https://github.com/w3c-cg/sstim/pull/17', created_at: '2026-12-02T10:00:00Z', state: 'closed', author_association: 'COLLABORATOR', user: { login: 'ttm', type: 'User' }, pull_request: { merged_at: '2026-12-02T11:00:00Z' }, labels: [] },
    { html_url: 'https://github.com/w3c-cg/sstim/pull/18', created_at: '2026-12-03T10:00:00Z', state: 'open', author_association: 'NONE', user: { login: 'renovate[bot]', type: 'Bot' }, pull_request: {}, labels: [] },
  ]
  const fetchImpl = async (url) => (url.includes('/repos/w3c-cg/sstim/issues') ? answer(200, issues) : answer(503, null))
  const report = await buildReport({ now: NOW, get: createFetcher({ fetchImpl }) })
  const [w3c] = report.independent_adoption.outside_github_activity.repositories
  expect(w3c.current_week.opened).toBe(1)
  expect(w3c.current_week.items[0]).toMatchObject({ kind: 'issue', outcome: 'open', url: issues[0].html_url })
  const text = JSON.stringify(report)
  expect(text).not.toContain('outside-person-x')
  expect(text).not.toContain('"login"')
})

test('running totals get their change since the previous report', () => {
  const previous = { a: [{ id: 'zenodo-concept-record', fetched_at: '2026-12-01T08:00:00Z', cumulative: { views: 800, downloads: null } }] }
  const report = { b: { id: 'zenodo-concept-record', cumulative: { views: 876, downloads: 169 } }, c: { id: 'new', cumulative: { n: 1 } } }
  addChanges(report, previous)
  expect(report.b.change_since_previous_report).toEqual({ previous_fetched_at: '2026-12-01T08:00:00Z', views: 76 })
  expect(report.c.change_since_previous_report).toBeUndefined()
})
