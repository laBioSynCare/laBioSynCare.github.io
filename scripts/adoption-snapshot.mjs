// adoption-snapshot.mjs: one small, read-only JSON report of the public signals
// that SSTIM and SSTIM Workbench are being found and used, for the last
// complete UTC week (Monday to Sunday) with the week before it for comparison.
//
//   node scripts/adoption-snapshot.mjs [--out <dir>] [--cache <dir>] [--refresh] [--now <ISO time>]
//
// Without --out the report goes to stdout. With it, the report is written to
// <dir>/adoption-<ISO week>.json, and counters that only exist as running
// totals (Zenodo, citations, Community Group participants) also get their
// change since the newest earlier report in that directory.
//
// What each number means, and what it is not, is documented in
// docs/ecosystem/ADOPTION_SNAPSHOT.md. In short: three kinds of evidence are
// kept apart (discovery, use, independent adoption), no two sources are ever
// summed, and a source that could not be read is null with a reason, never 0
// (CLAUDE.md §3.6).
//
// Cheap by construction: every URL is fetched at most once per run, answers
// are cached per ISO week under --cache (default node_modules/.cache/), and no
// credential is read. Package names, MCP Registry names, the hosted endpoint,
// the concept DOI and the Workbench identity come from the repository's own
// metadata; directory listings, registry checks and the outside-evidence
// ledger come from docs/ecosystem/adoption-sources.json.
//
// Privacy: the report holds counts, public listing states and public links.
// GitHub answers are reduced before they are cached, so account names never
// reach the cache or the report; the hosted endpoint's read-out is already
// aggregate (ADR 0069 to 0071), and only class totals of it are kept here.

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

import { PEOPLE_CLIENTS, clientKind } from '../services/sstim-mcp-remote/src/usage.mjs'

export const SCHEMA = 'sstim-adoption-snapshot/1'
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCES_FILE = 'docs/ecosystem/adoption-sources.json'
const USER_AGENT = 'sstim-adoption-snapshot/1 (+https://github.com/w3c-cg/sstim)'
const DAY_MS = 86_400_000
// The hosted endpoint has counted its calls since this UTC day (ADR 0069). A
// day without calls is absent from /usage, so this date, not the data, says
// which days were measured.
export const HOSTED_COUNTING_SINCE = '2026-11-29'
// GitHub accounts of this project's maintainers. Activity from accounts the
// repository itself marks as owner, member or collaborator is never outside.
const OWN_GITHUB_ACCOUNTS = new Set(['ttm', 'rfabbri'])
const PROJECT_ASSOCIATIONS = new Set(['OWNER', 'MEMBER', 'COLLABORATOR'])
// The preserved legacy origin (CLAUDE.md §3.7). Outside issues can land on
// either repository; codemeta.json names only the W3C-CG one.
const LEGACY_REPOSITORY = 'laBioSynCare/laBioSynCare.github.io'
const LISTING_METHODS_NOTE = 'initialize, server/discover, tools/list, ping, prompts/list, resources/list and other non-tool requests'

// ── dates ────────────────────────────────────────────────────────────────────

const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10)
const dayMs = (day) => Date.parse(`${day}T00:00:00Z`)

export function isoWeekLabel(mondayMs) {
  const thursday = new Date(mondayMs + 3 * DAY_MS)
  const year = thursday.getUTCFullYear()
  const week = Math.floor((thursday - Date.UTC(year, 0, 1)) / DAY_MS / 7) + 1
  return `${year}-W${String(week).padStart(2, '0')}`
}

/** The last complete Monday-to-Sunday UTC week before `now`, and the one before it. */
export function weekWindows(now) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const sinceMonday = (new Date(today).getUTCDay() + 6) % 7
  const currentStart = today - (sinceMonday + 7) * DAY_MS
  const span = (start) => ({ week: isoWeekLabel(start), start: isoDay(start), end: isoDay(start + 6 * DAY_MS) })
  return { current: span(currentStart), previous: span(currentStart - 7 * DAY_MS) }
}

export const daysOf = ({ start }) => Array.from({ length: 7 }, (_, i) => isoDay(dayMs(start) + i * DAY_MS))
const inWindow = (day, { start, end }) => day >= start && day <= end

/**
 * One week's total from a per-day series. Only days from `coveredFrom` to
 * `dataThrough` were measured; a week with any unmeasured day has a null value
 * and reports what it did see as `partial_value`, so it is never compared as
 * if it were whole.
 */
export function weekly(series, window, { dataThrough, coveredFrom = '0000-00-00', missingDayIsZero = false }) {
  let value = 0
  let covered = 0
  for (const day of daysOf(window)) {
    if (!dataThrough || day > dataThrough || day < coveredFrom) continue
    if (!series.has(day) && !missingDayIsZero) continue
    covered += 1
    value += series.get(day) ?? 0
  }
  if (covered === 7) return { value, days_covered: 7 }
  return covered ? { value: null, days_covered: covered, partial_value: value } : { value: null, days_covered: 0 }
}

// ── fetching, once per URL per run, cached per ISO week ───────────────────────

/**
 * `get(url, options)` resolves to { url, http_status, fetched_at, from_cache,
 * body, error }. It never throws: an unreachable source is a result with an
 * error. Only definitive answers (200 and 404) are cached, so a rate limit or
 * an outage is retried by the next run rather than remembered.
 */
export function createFetcher({ cacheDir = null, refresh = false, fetchImpl = fetch, timeoutMs = 20_000, clock = () => new Date() } = {}) {
  const memo = new Map()
  const stamp = () => clock().toISOString().replace(/\.\d{3}Z$/, 'Z')

  async function load(url, { method, accept, parse, reduce }) {
    const file = cacheDir && join(cacheDir, `${createHash('sha256').update(`${method} ${url}`).digest('hex').slice(0, 24)}.json`)
    if (file && !refresh && existsSync(file)) {
      try {
        return { ...JSON.parse(readFileSync(file, 'utf8')), from_cache: true }
      } catch {
        // An unreadable cache entry is fetched again.
      }
    }
    const fetched_at = stamp()
    let response
    try {
      response = await fetchImpl(url, {
        method,
        redirect: 'follow',
        headers: { Accept: accept, 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(timeoutMs),
      })
    } catch (error) {
      return { url, http_status: null, fetched_at, from_cache: false, body: null, error: `unreachable: ${error.message ?? error}` }
    }
    let body = null
    let error = null
    if (response.ok && method === 'GET') {
      try {
        const raw = parse === 'text' ? await response.text() : await response.json()
        body = reduce(raw)
      } catch (parseError) {
        error = `unreadable answer: ${parseError.message ?? parseError}`
      }
    } else if (!response.ok && response.status !== 404) {
      error = response.status === 429 || response.status === 403
        ? `refused or rate limited (HTTP ${response.status})`
        : `HTTP ${response.status}`
    }
    try { await response.body?.cancel?.() } catch { /* already consumed */ }
    const result = { url, http_status: response.status, fetched_at, from_cache: false, body, error }
    if (file && !error && (response.ok || response.status === 404)) {
      mkdirSync(cacheDir, { recursive: true })
      writeFileSync(file, `${JSON.stringify(result)}\n`)
    }
    return result
  }

  return function get(url, { method = 'GET', accept = 'application/json', parse = 'json', reduce = (raw) => raw } = {}) {
    const key = `${method} ${url}`
    if (!memo.has(key)) memo.set(key, load(url, { method, accept, parse, reduce }))
    return memo.get(key)
  }
}

/** The provenance every measured value carries. */
const provenance = (res) => ({
  source_url: res.url,
  fetched_at: res.fetched_at,
  http_status: res.http_status,
  from_cache: res.from_cache,
  ...(res.error ? { error: res.error } : {}),
})

// ── inventory, read from the repository ──────────────────────────────────────

const readText = (root, path) => readFileSync(join(root, path), 'utf8')
const readJson = (root, path) => JSON.parse(readText(root, path))

function constant(source, name) {
  const match = source.match(new RegExp(`export const ${name} = '([^']+)'`))
  if (!match) throw new Error(`no ${name} in src/ui/entrance/releaseMetadata.js`)
  return match[1]
}

export function readInventory(root = ROOT) {
  const pyproject = readText(root, 'packages/sstim/pyproject.toml')
  const project = pyproject.slice(pyproject.indexOf('[project]'))
  const field = (name) => project.match(new RegExp(`^${name}\\s*=\\s*"([^"]+)"`, 'm'))?.[1]
  const core = readJson(root, 'packages/sstim-js/package.json')
  const mcp = readJson(root, 'packages/sstim-mcp/package.json')
  const stdioServer = readJson(root, 'packages/sstim-mcp/server.json')
  const hostedServer = readJson(root, 'services/sstim-mcp-remote/server.json')
  const release = readText(root, 'src/ui/entrance/releaseMetadata.js')
  const codemeta = readJson(root, 'codemeta.json')
  const conceptDoi = constant(release, 'CONCEPT_DOI')
  const repository = new URL(codemeta.codeRepository).pathname.replace(/^\/|\.git$|\/$/g, '')
  return {
    vocabulary: {
      name: 'SSTIM',
      namespace: `${constant(release, 'NAMESPACE_IRI')}#`,
      latest_release: constant(release, 'RELEASE_VERSION'),
      concept_doi: conceptDoi,
      zenodo_deposit_shared_with_workbench: String(codemeta.identifier ?? '').endsWith(conceptDoi),
      source: 'src/ui/entrance/releaseMetadata.js',
    },
    python_client: { registry: 'PyPI', name: field('name'), repository_version: field('version'), source: 'packages/sstim/pyproject.toml' },
    js_client: { registry: 'npm', name: core.name, repository_version: core.version, source: 'packages/sstim-js/package.json' },
    mcp_stdio: {
      registry: 'npm',
      name: mcp.name,
      repository_version: mcp.version,
      mcp_registry_name: stdioServer.name,
      source: 'packages/sstim-mcp/package.json, packages/sstim-mcp/server.json',
    },
    mcp_hosted: {
      mcp_registry_name: hostedServer.name,
      endpoint: hostedServer.remotes?.[0]?.url ?? null,
      repository_version: hostedServer.version,
      package_registry: null,
      source: 'services/sstim-mcp-remote/server.json',
    },
    workbench: {
      name: 'SSTIM Workbench',
      url: codemeta.url,
      repository: codemeta.codeRepository,
      github_repository: repository,
      community_group: codemeta.publisher?.url ?? null,
      package_registry: null,
      note: 'Published as a web application and inside the Zenodo software deposit; not as a package.',
      source: 'codemeta.json',
    },
  }
}

// ── discovery: listings ──────────────────────────────────────────────────────

const npmUrl = (name) => `https://registry.npmjs.org/${name.replace('/', '%2F')}`

function publishedIn(uploads, windows) {
  const pick = (window) => Object.entries(uploads ?? {})
    .filter(([, at]) => inWindow(String(at).slice(0, 10), window))
    .map(([version, at]) => ({ version, day: String(at).slice(0, 10) }))
  return { current_week: pick(windows.current), previous_week: pick(windows.previous) }
}

const listingStatus = (res, found) => {
  if (res.error || res.http_status === null) return null
  if (res.http_status === 404) return 'not_listed'
  return found ? 'listed' : 'not_listed'
}

async function packageListings({ get, inventory, windows }) {
  const pypi = inventory.python_client
  const pypiRes = await get(`https://pypi.org/pypi/${pypi.name}/json`, {
    reduce: (raw) => ({
      latest: raw.info?.version ?? null,
      uploads: Object.fromEntries(Object.entries(raw.releases ?? {})
        .filter(([, files]) => files.length)
        .map(([version, files]) => [version, files.map((f) => f.upload_time_iso_8601).sort()[0]])),
    }),
  })
  const npm = async (subject) => {
    const res = await get(npmUrl(subject.name), {
      reduce: (raw) => ({
        latest: raw['dist-tags']?.latest ?? null,
        deprecated_latest: Boolean(raw.versions?.[raw['dist-tags']?.latest]?.deprecated),
        uploads: Object.fromEntries(Object.entries(raw.time ?? {}).filter(([k]) => !['created', 'modified'].includes(k))),
      }),
    })
    return { subject, res }
  }
  const [core, mcp] = await Promise.all([npm(inventory.js_client), npm(inventory.mcp_stdio)])
  const registryEntry = (subject, { name, res }) => ({
    id: `${subject.registry.toLowerCase()}-${name}`,
    subject: subject === inventory.python_client ? 'python_client' : subject === inventory.js_client ? 'js_client' : 'mcp_stdio',
    registry: subject.registry,
    record: name,
    status: listingStatus(res, Boolean(res.body?.latest)),
    submitted_by: 'maintainer',
    latest_version: res.body?.latest ?? null,
    repository_version: subject.repository_version,
    versions_published: res.body ? publishedIn(res.body.uploads, windows) : null,
    ...provenance(res),
  })
  return {
    entries: [
      registryEntry(pypi, { name: pypi.name, res: pypiRes }),
      registryEntry(inventory.js_client, { name: core.subject.name, res: core.res }),
      registryEntry(inventory.mcp_stdio, { name: mcp.subject.name, res: mcp.res }),
    ],
    uploads: { [pypi.name]: pypiRes.body?.uploads, [core.subject.name]: core.res.body?.uploads, [mcp.subject.name]: mcp.res.body?.uploads },
    latest: { pypi: pypiRes.body?.latest, [core.subject.name]: core.res.body?.latest, [mcp.subject.name]: mcp.res.body?.latest },
  }
}

async function mcpRegistryListings({ get, inventory }) {
  const names = [inventory.mcp_stdio.mcp_registry_name, inventory.mcp_hosted.mcp_registry_name]
  const res = await get(`https://registry.modelcontextprotocol.io/v0.1/servers?search=${encodeURIComponent(inventory.mcp_stdio.mcp_registry_name)}`, {
    reduce: (raw) => ({
      next_cursor: raw.metadata?.nextCursor ?? null,
      servers: (raw.servers ?? []).map((s) => {
        const official = s._meta?.['io.modelcontextprotocol.registry/official'] ?? {}
        return { name: s.server?.name, version: s.server?.version, status: official.status, isLatest: official.isLatest, publishedAt: official.publishedAt }
      }),
    }),
  })
  return names.map((name) => {
    const latest = res.body?.servers.find((s) => s.name === name && s.isLatest)
    let status = listingStatus(res, Boolean(latest && latest.status === 'active'))
    if (status === 'not_listed' && res.body?.next_cursor) status = null
    return {
      id: `mcp-registry-${name}`,
      subject: name === inventory.mcp_hosted.mcp_registry_name ? 'mcp_hosted' : 'mcp_stdio',
      registry: 'Official MCP Registry',
      record: name,
      status,
      submitted_by: 'maintainer',
      latest_version: latest?.version ?? null,
      latest_published_at: latest?.publishedAt ?? null,
      ...provenance(res),
      ...(status === null && !res.error ? { error: 'search was paginated and the entry was not on the first page' } : {}),
    }
  })
}

async function githubPullRequest(get, url) {
  const [, owner, repo, number] = url.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/)
  return get(`https://api.github.com/repos/${owner}/${repo}/pulls/${number}`, {
    accept: 'application/vnd.github+json',
    reduce: (raw) => ({ state: raw.state, merged_at: raw.merged_at ?? null, created_at: raw.created_at, closed_at: raw.closed_at ?? null }),
  })
}

async function directoryListings({ get, sources }) {
  return Promise.all(sources.directory_listings.map(async (entry) => {
    const base = {
      id: entry.id, subject: entry.subject, registry: entry.directory, record: entry.url,
      submitted_by: entry.submitted_by, recorded_in: entry.recorded_in,
    }
    if (entry.check === 'unverifiable') {
      return { ...base, status: null, reason: entry.reason }
    }
    if (entry.check === 'page') {
      const res = await get(entry.url, { method: 'HEAD', accept: 'text/html' })
      return { ...base, status: listingStatus(res, res.http_status === 200), ...provenance(res) }
    }
    const res = await githubPullRequest(get, entry.url)
    const pr = res.body
    const outcome = !pr ? null : pr.merged_at ? 'pull_request_merged' : pr.state === 'open' ? 'pull_request_open' : 'pull_request_closed_unmerged'
    return {
      ...base,
      status: outcome === 'pull_request_merged' ? 'accepted' : outcome === 'pull_request_open' ? 'submitted' : outcome ? 'not_listed' : null,
      outcome,
      ...provenance(res),
    }
  }))
}

async function vocabularyListings({ get, sources }) {
  return Promise.all(sources.vocabulary_registries.map(async (entry) => {
    const base = {
      id: entry.id, subject: 'vocabulary', registry: entry.registry,
      submitted_by: entry.submitted_by, recorded_in: entry.recorded_in,
    }
    if (entry.check === 'unverifiable') return { ...base, status: null, reason: entry.reason }
    const text = entry.url.endsWith('.txt')
    const res = await get(entry.url, {
      parse: text ? 'text' : 'json',
      accept: text ? 'text/plain' : 'application/json',
      reduce: (raw) => (entry.check === 'nonempty_json_array' ? { records: Array.isArray(raw) ? raw.length : 0 } : { present: true }),
    })
    const found = entry.check === 'nonempty_json_array' ? (res.body?.records ?? 0) > 0 : res.http_status === 200
    return {
      ...base,
      status: listingStatus(res, found),
      ...provenance(res),
    }
  }))
}

async function zenodoListing({ get, inventory }) {
  const recid = inventory.vocabulary.concept_doi.split('zenodo.')[1]
  const res = await get(`https://zenodo.org/api/records/${recid}`, {
    reduce: (raw) => ({ version: raw.metadata?.version ?? null, record: raw.id ?? null, stats: raw.stats ?? null }),
  })
  const s = res.body?.stats
  return {
    id: 'zenodo-concept-record',
    subject: inventory.vocabulary.zenodo_deposit_shared_with_workbench ? 'vocabulary_and_workbench' : 'vocabulary',
    registry: 'Zenodo',
    record: `https://doi.org/${inventory.vocabulary.concept_doi}`,
    status: listingStatus(res, Boolean(res.body?.record)),
    submitted_by: 'maintainer',
    latest_version: res.body?.version ?? null,
    metric: 'Zenodo record statistics (views and downloads, robots filtered by Zenodo under COUNTER rules)',
    definition: 'Running totals since the first version: `all_versions_*` across every version of the concept record, `latest_version_*` for the newest version alone. Unique counts are Zenodo\'s, per visit, not per person.',
    cumulative: s ? {
      all_versions_views: s.views, all_versions_unique_views: s.unique_views,
      all_versions_downloads: s.downloads, all_versions_unique_downloads: s.unique_downloads,
      latest_version_views: s.version_views, latest_version_downloads: s.version_downloads,
    } : null,
    current_week: null,
    previous_week: null,
    weekly_reason: 'Zenodo publishes running totals only, with no per-day series; the change between two reports is the closest weekly figure, and it is not aligned to week boundaries.',
    limitations: [
      inventory.vocabulary.zenodo_deposit_shared_with_workbench
        ? 'One deposit holds both the vocabulary and the Workbench software (codemeta.json names the same concept DOI), so these counts cannot be split between them.'
        : 'The deposit holds the vocabulary release.',
      'Includes the maintainer\'s own visits.',
    ],
    ...provenance(res),
  }
}

// ── discovery: downloads ─────────────────────────────────────────────────────

async function npmDownloads({ get, windows, name, uploads }) {
  const res = await get(`https://api.npmjs.org/downloads/range/${windows.previous.start}:${windows.current.end}/${name}`, {
    reduce: (raw) => ({ end: raw.end ?? null, days: (raw.downloads ?? []).map((d) => [d.day, d.downloads]) }),
  })
  const series = new Map(res.body?.days ?? [])
  const dataThrough = res.body ? [...series.keys()].sort().at(-1) ?? null : null
  const publishDays = new Set(Object.values(uploads ?? {}).map((at) => String(at).slice(0, 10)))
  const onPublishDays = (window) => (uploads ? daysOf(window).filter((d) => publishDays.has(d) && series.has(d)).reduce((n, d) => n + series.get(d), 0) : null)
  return {
    id: `npm-downloads-${name}`,
    subject: name,
    metric: 'npm registry downloads',
    definition: 'Package tarball downloads counted by npm per UTC day, summed over the week. Every install counts, including CI, mirrors, scanners and repeat installs; it is not a count of users.',
    data_through: dataThrough,
    current_week: weekly(series, windows.current, { dataThrough }),
    previous_week: weekly(series, windows.previous, { dataThrough }),
    context: {
      downloads_on_publish_days: { current_week: onPublishDays(windows.current), previous_week: onPublishDays(windows.previous) },
      note: 'Publish days draw registry mirrors, scanners and the maintainer\'s own verification installs.',
    },
    limitations: [
      'Not de-duplicated and not separable by who installed.',
      name.endsWith('/mcp') ? 'Every build of the hosted adapter installs @sstim/mcp; those builds are not counted here, so they cannot be subtracted.' : null,
    ].filter(Boolean),
    ...provenance(res),
  }
}

async function pypiDownloads({ get, windows, name, uploads, sources }) {
  const res = await get(`https://pypistats.org/api/packages/${name}/overall?mirrors=false`, {
    reduce: (raw) => ({ days: (raw.data ?? []).filter((r) => r.category === 'without_mirrors').map((r) => [r.date, r.downloads]) }),
  })
  const series = new Map(res.body?.days ?? [])
  const dataThrough = res.body ? [...series.keys()].sort().at(-1) ?? null : null
  const automation = sources.known_automation.filter((a) => a.affects === `pypi:${name}`)
  const runs = await Promise.all(automation.map(async (a) => {
    const runRes = await get(`https://api.github.com/repos/${a.github_repository}/actions/runs?created=${windows.previous.start}..${windows.current.end}&per_page=100`, {
      accept: 'application/vnd.github+json',
      reduce: (raw) => ({ total: raw.total_count ?? 0, days: (raw.workflow_runs ?? []).map((r) => String(r.created_at).slice(0, 10)) }),
    })
    const complete = runRes.body && runRes.body.days.length === runRes.body.total
    const count = (window) => (complete ? runRes.body.days.filter((d) => inWindow(d, window)).length : null)
    return {
      github_repository: a.github_repository,
      what: a.what,
      workflow_runs: { current_week: count(windows.current), previous_week: count(windows.previous) },
      recorded_in: a.recorded_in,
      ...provenance(runRes),
    }
  }))
  const publishDays = new Set(Object.values(uploads ?? {}).map((at) => String(at).slice(0, 10)))
  const onPublishDays = (window) => (uploads && dataThrough ? daysOf(window).filter((d) => publishDays.has(d) && d <= dataThrough).reduce((n, d) => n + (series.get(d) ?? 0), 0) : null)
  return {
    id: `pypi-downloads-${name}`,
    subject: name,
    metric: 'PyPI downloads without mirrors (pypistats.org)',
    definition: 'Downloads of any file of the project per UTC day as pypistats.org reports them from PyPI\'s public BigQuery data, excluding known mirrors, summed over the week. Every pip install counts, including CI and repeat installs; it is not a count of users.',
    data_through: dataThrough,
    current_week: weekly(series, windows.current, { dataThrough, missingDayIsZero: true }),
    previous_week: weekly(series, windows.previous, { dataThrough, missingDayIsZero: true }),
    context: {
      downloads_on_publish_days: { current_week: onPublishDays(windows.current), previous_week: onPublishDays(windows.previous) },
      known_first_party_automation: runs,
      note: 'Known automation is reported beside the count, not subtracted from it: the downloads per run are not recorded anywhere.',
    },
    limitations: [
      'pypistats.org omits days with no downloads, so a day absent before data_through is counted as 0.',
      'Not de-duplicated and not separable by who installed.',
    ],
    ...provenance(res),
  }
}

async function jsdelivrFetches({ get, windows, inventory }) {
  const repo = inventory.workbench.github_repository
  const res = await get(`https://data.jsdelivr.com/v1/stats/packages/gh/${repo}?period=month`, {
    reduce: (raw) => ({ days: Object.entries(raw.hits?.dates ?? {}) }),
  })
  const series = new Map(res.body?.days ?? [])
  const dataThrough = res.body ? [...series.keys()].sort().at(-1) ?? null : null
  return {
    id: `jsdelivr-gh-${repo}`,
    subject: 'vocabulary_and_workbench',
    metric: 'jsDelivr CDN requests for files of the GitHub repository',
    definition: `Requests served by cdn.jsdelivr.net/gh/${repo}@<ref>/ for any file at any ref, per UTC day, summed over the week. Nothing in this repository links to jsDelivr, so these are fetches by others, but crawlers count too.`,
    data_through: dataThrough,
    current_week: weekly(series, windows.current, { dataThrough }),
    previous_week: weekly(series, windows.previous, { dataThrough }),
    limitations: [
      'Counts every file in the repository, ontology modules or not; the per-file split is at /v1/stats/packages/gh/<repo>@<ref>/files and is not read here.',
      'Treat the most recent days as provisional.',
    ],
    ...provenance(res),
  }
}

// ── use ──────────────────────────────────────────────────────────────────────

const PEOPLE_LABEL = (client) => PEOPLE_CLIENTS.find(([, pattern]) => pattern.test(client))?.[0] ?? client
const SUBSTANTIVE = {
  sstim_get_concept: 'term_lookups',
  sstim_search_concepts: 'term_searches',
  sstim_prepare_feedback: 'feedback_links_prepared',
  sstim_list_releases: 'release_listings',
  sstim_search_directory: 'directory_searches',
}

/** Weekly class totals from /usage `byDay`, for days the counter was running. */
export function summarizeHostedWeek(byDay, window, { dataThrough, coveredFrom = HOSTED_COUNTING_SINCE }) {
  const days = daysOf(window).filter((d) => d >= coveredFrom && d <= dataThrough)
  const empty = () => ({
    listing_calls: 0,
    tool_calls: 0,
    ...Object.fromEntries(Object.values(SUBSTANTIVE).map((k) => [k, 0])),
    unknown_tool_calls: 0,
    failed_tool_calls: 0,
    distinct_client_names: new Set(),
  })
  const classes = { people: empty(), automated: empty() }
  const peopleClients = new Map()
  let ownChecks = 0
  for (const { day, counts } of byDay ?? []) {
    if (!days.includes(day)) continue
    for (const { method, tool, outcome, client, n } of counts) {
      const kind = clientKind(client)
      if (kind === 'ours') { ownChecks += n; continue }
      const c = classes[kind]
      c.distinct_client_names.add(client)
      if (kind === 'people') peopleClients.set(PEOPLE_LABEL(client), (peopleClients.get(PEOPLE_LABEL(client)) ?? 0) + n)
      if (method !== 'tools-call') { c.listing_calls += n; continue }
      c.tool_calls += n
      if (outcome !== 'ok') c.failed_tool_calls += n
      else if (SUBSTANTIVE[tool]) c[SUBSTANTIVE[tool]] += n
      else c.unknown_tool_calls += n
    }
  }
  const close = (c) => ({ ...c, distinct_client_names: c.distinct_client_names.size })
  const totals = {
    probable_people: { ...close(classes.people), clients: [...peopleClients].map(([client, calls]) => ({ client, calls })).sort((a, b) => b.calls - a.calls) },
    automated: close(classes.automated),
    excluded_own_checks: ownChecks,
  }
  if (days.length === 7) return { value: totals, days_covered: 7 }
  return days.length ? { value: null, days_covered: days.length, partial_value: totals } : { value: null, days_covered: 0 }
}

async function hostedMcpUse({ get, inventory, windows, now }) {
  const endpoint = new URL(inventory.mcp_hosted.endpoint)
  const days = Math.min(90, Math.round((dayMs(isoDay(now.getTime())) - dayMs(windows.previous.start)) / DAY_MS) + 1)
  const res = await get(`${endpoint.origin}/usage?days=${days}`, {
    reduce: (raw) => ({ until: raw.until ?? null, byDay: raw.byDay ?? [] }),
  })
  const lastComplete = res.body?.until ? isoDay(dayMs(res.body.until) - DAY_MS) : null
  const dataThrough = lastComplete && lastComplete < windows.current.end ? lastComplete : res.body ? windows.current.end : null
  const week = (window) => (res.body ? summarizeHostedWeek(res.body.byDay, window, { dataThrough }) : null)
  return {
    id: 'hosted-mcp-usage',
    subject: 'mcp_hosted',
    metric: 'JSON-RPC requests to the hosted MCP endpoint, by client class',
    definition: `Requests counted by the endpoint itself (ADR 0069 to 0071), per UTC day, summed over the week. listing_calls are ${LISTING_METHODS_NOTE}; tool_calls are tools/call requests, of which term_lookups, term_searches, feedback_links_prepared, release_listings and directory_searches (from 2026-12-17) succeeded, failed_tool_calls did not, and unknown_tool_calls named no published tool. probable_people are clients whose software name is on the endpoint's list of interactive assistants (ChatGPT, Claude, Claude Code, Cursor and others); automated is every other outside client. SSTIM's own checks (clients named sstim-*) are excluded and counted separately.`,
    data_through: dataThrough,
    counting_since: HOSTED_COUNTING_SINCE,
    current_week: week(windows.current),
    previous_week: week(windows.previous),
    protocol_validation: null,
    protocol_validation_reason: 'The hosted endpoint has no validation tool; sstim_validate exists only in the locally installed stdio server.',
    limitations: [
      'Calls, not people: no user is identified, so unique users cannot be counted.',
      'The people class is a name heuristic: it misses software it does not name, a bot can borrow a listed name, and it cannot tell a person from automated runs of the same software, such as a directory\'s periodic health check.',
      'For ChatGPT and Claude the call comes from the provider\'s servers.',
      `Counting started on ${HOSTED_COUNTING_SINCE}; a week before or across that day has value null and its counted days as partial_value.`,
    ],
    ...provenance(res),
  }
}

function unmeasuredUse(inventory) {
  return {
    mcp_local_stdio: {
      subject: 'mcp_stdio',
      value: null,
      reason: 'The stdio server runs on the user\'s machine and reports nothing back, by design. Its npm downloads are discovery, not use, and are not used to estimate it.',
    },
    python_and_js_clients: {
      subject: [inventory.python_client.name, inventory.js_client.name],
      value: null,
      reason: 'The clients have no telemetry. Their downloads are reported under discovery.',
    },
    workbench: {
      subject: 'workbench',
      value: null,
      reason: 'No existing aggregate: the Workbench has no analytics or usage counter, so starting a preview, validating a record or exporting a patch is not measured; GitHub Pages and w3id.org keep no logs the project can read. GitHub repository traffic, archived privately, measures repository pages, not Workbench use. v1 adds no tracking.',
    },
    vocabulary_resolution: {
      subject: 'vocabulary',
      value: null,
      reason: 'Resolutions of w3id.org/sstim IRIs and fetches of the Turtle from GitHub Pages are not logged anywhere readable. CDN fetches through jsDelivr are reported under discovery.',
    },
  }
}

// ── independent adoption ─────────────────────────────────────────────────────

async function outsideGithubActivity({ get, windows, repository }) {
  const res = await get(`https://api.github.com/repos/${repository}/issues?state=all&since=${windows.previous.start}T00:00:00Z&per_page=100`, {
    accept: 'application/vnd.github+json',
    // Reduced before caching: no account name is kept, only whether it is ours.
    reduce: (raw) => ({
      page_full: raw.length >= 100,
      items: raw.map((i) => ({
        url: i.html_url,
        kind: i.pull_request ? 'pull_request' : 'issue',
        created: String(i.created_at).slice(0, 10),
        state: i.state,
        merged: Boolean(i.pull_request?.merged_at),
        state_reason: i.state_reason ?? null,
        labels: (i.labels ?? []).map((l) => l.name),
        outside: !PROJECT_ASSOCIATIONS.has(i.author_association) && i.user?.type !== 'Bot' && !OWN_GITHUB_ACCOUNTS.has(i.user?.login),
      })),
    }),
  })
  const pick = (window) => {
    if (!res.body) return null
    const items = res.body.items.filter((i) => i.outside && inWindow(i.created, window))
      .map(({ outside, ...rest }) => ({ ...rest, outcome: rest.kind === 'pull_request' ? (rest.merged ? 'merged' : rest.state === 'open' ? 'open' : 'closed_unmerged') : rest.state === 'open' ? 'open' : `closed_${rest.state_reason ?? 'unspecified'}` }))
    return { opened: items.length, items }
  }
  return {
    repository,
    current_week: pick(windows.current),
    previous_week: pick(windows.previous),
    ...(res.body?.page_full ? { truncated: true } : {}),
    ...provenance(res),
  }
}

async function citations({ get, inventory }) {
  const doi = inventory.vocabulary.concept_doi
  const [openalex, datacite] = await Promise.all([
    get(`https://api.openalex.org/works/doi:${doi}?select=id,cited_by_count`, { reduce: (raw) => ({ work: raw.id ?? null, cited_by: raw.cited_by_count ?? null }) }),
    get(`https://api.datacite.org/dois/${doi}`, { reduce: (raw) => ({ cited_by: raw.data?.attributes?.citationCount ?? null }) }),
  ])
  return [
    {
      id: 'openalex-citations',
      subject: 'vocabulary_and_workbench',
      metric: 'Works citing the concept DOI (OpenAlex cited_by_count)',
      definition: `Running total of works OpenAlex has indexed as citing ${doi}.`,
      cumulative: { cited_by: openalex.body?.cited_by ?? null },
      openalex_work: openalex.body?.work ?? null,
      limitations: ['Covers what OpenAlex indexes; citations of a version DOI or of an IRI without a DOI are not counted.', 'Without an API key requests share a small free daily budget.'],
      ...provenance(openalex),
    },
    {
      id: 'datacite-citations',
      subject: 'vocabulary_and_workbench',
      metric: 'Citations of the concept DOI (DataCite citationCount)',
      definition: `Running total of citations DataCite holds for ${doi}, from Crossref and DataCite metadata.`,
      cumulative: { cited_by: datacite.body?.cited_by ?? null },
      limitations: ['Only citations that a publisher deposited as related identifiers.'],
      ...provenance(datacite),
    },
  ]
}

async function dependents({ get, latest, inventory }) {
  const targets = [
    ['pypi', inventory.python_client.name, latest.pypi],
    ['npm', inventory.js_client.name, latest[inventory.js_client.name]],
    ['npm', inventory.mcp_stdio.name, latest[inventory.mcp_stdio.name]],
  ]
  return Promise.all(targets.map(async ([system, name, version]) => {
    const base = { id: `depsdev-dependents-${name}`, subject: name, version: version ?? null, metric: 'Packages depending on this version (deps.dev dependentCount)' }
    if (!version) return { ...base, value: null, reason: 'The registry listing could not be read, so the version to ask about is unknown.' }
    const res = await get(`https://api.deps.dev/v3alpha/systems/${system}/packages/${encodeURIComponent(name)}/versions/${encodeURIComponent(version)}:dependents`, {
      reduce: (raw) => ({ count: raw.dependentCount ?? null }),
    })
    return {
      ...base,
      value: res.body?.count ?? null,
      ...(res.http_status === 404 ? { reason: 'deps.dev holds no dependents record for this version, which is not the same as none.' } : {}),
      ...provenance(res),
    }
  }))
}

async function communityGroup({ get, inventory }) {
  const path = inventory.workbench.community_group?.match(/\/groups\/(cg\/[^/]+)/)?.[1]
  if (!path) return { id: 'w3c-community-group', value: null, reason: 'codemeta.json names no W3C group.' }
  const res = await get(`https://api.w3.org/groups/${path}/participations`, { reduce: (raw) => ({ total: raw.total ?? null }) })
  return {
    id: 'w3c-community-group',
    subject: 'vocabulary',
    metric: 'W3C Community Group participants',
    definition: 'Running total of participants the W3C API lists for the group, the chair included.',
    cumulative: { participants: res.body?.total ?? null },
    ...provenance(res),
  }
}

function ledger(sources) {
  const entries = sources.outside_evidence
  const tally = (party) => entries.filter((e) => e.party === party).reduce((acc, e) => ({ ...acc, [e.kind]: (acc[e.kind] ?? 0) + 1 }), {})
  return {
    source_url: SOURCES_FILE,
    definition: 'Verified entries in the curated ledger, counted by kind: integration, reproducible_example, contribution, citation, used_as_material, catalog_import. meets_adoption_definition follows docs/ecosystem/ADOPTION.md §1: someone outside publishes a protocol, session or assessment in SSTIM.',
    outside_by_kind: tally('outside'),
    first_party_by_kind: tally('first_party'),
    outside_meeting_adoption_definition: entries.filter((e) => e.party === 'outside' && e.meets_adoption_definition).length,
    entries,
    limitations: ['Holds what code search and manual review found and verified; new entries are added by hand, so an absence here is not evidence of absence.'],
  }
}

// ── the report ───────────────────────────────────────────────────────────────

function cumulativeIndex(report) {
  const index = new Map()
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk)
    if (!node || typeof node !== 'object') return
    if (node.id && node.cumulative) index.set(node.id, node)
    Object.values(node).forEach(walk)
  }
  walk(report)
  return index
}

/** Add each running total's change since the previous report, in place. */
export function addChanges(report, previous) {
  if (!previous) return report
  const before = cumulativeIndex(previous)
  for (const [id, node] of cumulativeIndex(report)) {
    const prior = before.get(id)
    if (!prior) continue
    const change = {}
    for (const [key, value] of Object.entries(node.cumulative ?? {})) {
      const was = prior.cumulative?.[key]
      if (typeof value === 'number' && typeof was === 'number') change[key] = value - was
    }
    node.change_since_previous_report = { previous_fetched_at: prior.fetched_at ?? null, ...change }
  }
  return report
}

export async function buildReport({ root = ROOT, now = new Date(), get, previous = null }) {
  const windows = weekWindows(now)
  const inventory = readInventory(root)
  const sources = readJson(root, SOURCES_FILE)

  const packages = await packageListings({ get, inventory, windows })
  const [mcpRegistry, directories, vocabulary, zenodo, npmCore, npmMcp, pypi, jsdelivr, hosted, outsideW3c, outsideLegacy, cites, deps, cg] = await Promise.all([
    mcpRegistryListings({ get, inventory }),
    directoryListings({ get, sources }),
    vocabularyListings({ get, sources }),
    zenodoListing({ get, inventory }),
    npmDownloads({ get, windows, name: inventory.js_client.name, uploads: packages.uploads[inventory.js_client.name] }),
    npmDownloads({ get, windows, name: inventory.mcp_stdio.name, uploads: packages.uploads[inventory.mcp_stdio.name] }),
    pypiDownloads({ get, windows, name: inventory.python_client.name, uploads: packages.uploads[inventory.python_client.name], sources }),
    jsdelivrFetches({ get, windows, inventory }),
    hostedMcpUse({ get, inventory, windows, now }),
    outsideGithubActivity({ get, windows, repository: inventory.workbench.github_repository }),
    outsideGithubActivity({ get, windows, repository: LEGACY_REPOSITORY }),
    citations({ get, inventory }),
    dependents({ get, latest: packages.latest, inventory }),
    communityGroup({ get, inventory }),
  ])

  const report = {
    schema: SCHEMA,
    generated_by: 'scripts/adoption-snapshot.mjs',
    documentation: 'docs/ecosystem/ADOPTION_SNAPSHOT.md',
    fetched_at: now.toISOString().replace(/\.\d{3}Z$/, 'Z'),
    window: {
      definition: 'The last complete ISO week (Monday 00:00 to Sunday 24:00 UTC) before fetched_at, and the week before it.',
      current: windows.current,
      previous: windows.previous,
    },
    reading_rules: [
      'Three kinds of evidence are kept apart: discovery (being found), use (being called), independent adoption (outside parties building on SSTIM).',
      'No figure is summed across sources, and none is a count of users.',
      'null means unmeasured or unavailable, with a reason or an error beside it; it never means 0.',
      'A week that a source did not cover in full has value null and states days_covered and partial_value.',
    ],
    subjects: inventory,
    discovery: {
      listing_rules: [
        'status is listed, not_listed, submitted (an open pull request), accepted (a merged one), or null when it could not be verified; a null carries its reason or error.',
        'A listing shows that SSTIM can be found. It says nothing about use (docs/ecosystem/ADOPTION.md §1).',
        'Vocabulary registries are checked for presence only; `make registry-verify` checks what several of those records say.',
        'For a directory reached by pull request, what is read is the pull request\'s state, not the published list.',
      ],
      listings: [...packages.entries, ...mcpRegistry, ...directories, ...vocabulary, zenodo],
      downloads: [npmCore, npmMcp, pypi, jsdelivr],
    },
    use: {
      hosted_mcp: hosted,
      ...unmeasuredUse(inventory),
    },
    independent_adoption: {
      ledger: ledger(sources),
      outside_github_activity: {
        definition: 'Issues and pull requests opened in the week by accounts that are neither the project\'s nor marked by GitHub as owner, member or collaborator, and are not bots. An opened issue is interest, not adoption; each item carries its outcome as it stands.',
        repositories: [outsideW3c, outsideLegacy],
      },
      citations: cites,
      dependents: deps,
      community_group: cg,
    },
  }
  return addChanges(report, previous)
}

// ── command line ─────────────────────────────────────────────────────────────

function newestEarlierReport(out, week) {
  if (!out || !existsSync(out)) return null
  const earlier = readdirSync(out).filter((f) => /^adoption-\d{4}-W\d{2}\.json$/.test(f) && f < `adoption-${week}.json`).sort()
  return earlier.length ? JSON.parse(readFileSync(join(out, earlier.at(-1)), 'utf8')) : null
}

function summaryLines(report) {
  const fmt = (w) => (w == null ? 'unavailable' : w.value ?? `partial (${w.days_covered}/7 days: ${w.partial_value ?? 0})`)
  const lines = [`SSTIM adoption snapshot, ${report.window.current.week} (${report.window.current.start} to ${report.window.current.end})`]
  for (const d of report.discovery.downloads) lines.push(`  ${d.metric}, ${d.subject}: ${fmt(d.current_week)} (previous ${fmt(d.previous_week)})`)
  const hosted = report.use.hosted_mcp.current_week
  const h = hosted?.value ?? hosted?.partial_value
  if (h) lines.push(`  hosted MCP, probable people: ${h.probable_people.tool_calls} tool calls, ${h.probable_people.listing_calls} listing calls; automated: ${h.automated.tool_calls} tool calls (${hosted.days_covered}/7 days)`)
  const failed = []
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk)
    if (!node || typeof node !== 'object') return
    if (node.error) failed.push(`${node.id ?? node.repository ?? node.source_url}: ${node.error}`)
    Object.values(node).forEach(walk)
  }
  walk(report)
  for (const f of failed) lines.push(`  unavailable: ${f}`)
  return lines
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const { values } = parseArgs({
    options: {
      out: { type: 'string' },
      cache: { type: 'string' },
      refresh: { type: 'boolean', default: false },
      now: { type: 'string' },
    },
  })
  const now = values.now ? new Date(values.now) : new Date()
  if (Number.isNaN(now.getTime())) {
    console.error('usage: node scripts/adoption-snapshot.mjs [--out <dir>] [--cache <dir>] [--refresh] [--now <ISO time>]')
    process.exit(2)
  }
  const { current } = weekWindows(now)
  const cacheRoot = values.cache ?? join(ROOT, 'node_modules', '.cache', 'sstim-adoption-snapshot')
  const get = createFetcher({ cacheDir: join(cacheRoot, current.week), refresh: values.refresh })
  const report = await buildReport({ now, get, previous: newestEarlierReport(values.out, current.week) })
  const text = `${JSON.stringify(report, null, 2)}\n`
  if (values.out) {
    mkdirSync(values.out, { recursive: true })
    const file = resolve(values.out, `adoption-${current.week}.json`)
    writeFileSync(file, text)
    console.error(`wrote ${file}`)
  } else {
    process.stdout.write(text)
  }
  for (const line of summaryLines(report)) console.error(line)
}
