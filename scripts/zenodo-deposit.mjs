#!/usr/bin/env node
// Deposit a tagged release into the existing Zenodo record, over the API.
//
// Why this exists rather than the GitHub webhook. The webhook binds deposits to
// one GitHub repository, and the repository is moving to `w3c-cg/sstim`
// (docs/ecosystem/W3C_REPOSITORY_MIGRATION_REPORT.md). Two consequences:
//
//   1. Both repositories currently carry identical commits, so the next tag
//      exists in both. Two connected repositories would mint two deposits and
//      two DOI series for one artifact.
//   2. Relinking the webhook to the new repository may or may not preserve the
//      concept DOI; that question is open with Zenodo as ticket #3326190.
//
// The concept DOI belongs to the Zenodo *record*, not to the GitHub repository,
// and depositing a new version into the existing record keeps one continuous
// series no matter which repository the tag came from. That makes the move
// invisible to every existing citation, and it needs no answer from anyone.
//
// The parent record is derived from `void.ttl`, so this script cannot deposit
// into the wrong series by carrying a stale number.
//
// Usage:
//   node scripts/zenodo-deposit.mjs --version 0.17.0                 # dry run
//   ZENODO_TOKEN=... node scripts/zenodo-deposit.mjs --version 0.17.0 --publish
//
// The token needs the `deposit:write` and `deposit:actions` scopes. Dry run is
// the default and performs no network write.

import { execFileSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const API = 'https://zenodo.org/api'
// Zenodo's traffic filter answers writes from Node's default `User-Agent: node`
// with a 403 page blaming "unusual traffic from your network". Measured
// 2026-09-23: the same authenticated POST from the same machine passed from curl
// and from Node with this header, and was refused from Node without it, which is
// what blocked the 0.18.0 deposit three times. Say which tool is calling.
const USER_AGENT = 'sstim-zenodo-deposit (+https://github.com/w3c-cg/sstim)'
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8')

/**
 * The record to deposit into: the latest published version, whose DOI void.ttl
 * already names. Zenodo's `newversion` action is taken on the latest version of
 * a series, and it is the same series the concept DOI resolves to.
 */
export function parentRecordId(voidTtl) {
  const doi = voidTtl.match(/dct:hasVersion\s+<https:\/\/doi\.org\/([^>]+)>/)?.[1]
  const id = doi?.match(/zenodo\.(\d+)$/)?.[1]
  if (!id) throw new Error('zenodo-deposit: void.ttl names no Zenodo version DOI to build on')
  return { id, doi }
}

/**
 * The deposit metadata. `.zenodo.json` is already in Zenodo's legacy deposit
 * schema, which is why it is the payload rather than a second copy of it: the
 * GitHub webhook read exactly this file, so switching to the API changes who
 * sends the metadata and not what the metadata says.
 *
 * Two keys in the file are not part of that schema, and the legacy endpoint
 * rejects a whole deposit on any field it does not know rather than ignoring it.
 * `custom_fields` is a sibling of `metadata` in the newer API, not a key inside
 * it. `licenses` is the archive's three licences by artifact class, which only
 * the newer API's `rights` list can hold; the legacy `license` beside it takes
 * one id, which is why a deposit alone leaves the record saying CC BY 4.0.
 * `scripts/zenodo-sync.mjs` sends both, and the deposit prints a reminder to
 * run it.
 *
 * Organisations among the creators and contributors stay out too. Zenodo
 * records every name that arrives through the legacy schema as a person's: the
 * legacy deserializer in zenodo-rdm (`PersonSchema` in
 * site/zenodo_rdm/legacy/deserializers/metadata.py) fixes the type at
 * "personal" whatever is sent, and files a name without a comma as a surname.
 * A sponsor deposited that way would be published, and registered with
 * DataCite, as a person called by the organisation's name. The deposit sends
 * people only, and the sync adds each organisation as one.
 */
export const NOT_LEGACY_METADATA = ['custom_fields', 'licenses']

/**
 * Whether a creator or contributor in `.zenodo.json` is a person or an
 * organisation.
 *
 * The legacy schema has no field for this, so the file borrows DataCite's
 * `nameType`: an entry with `"name_type": "Organizational"` is an organisation,
 * and every other entry is a person. Nothing is inferred from the name, because
 * a person may go by one name and an organisation's name may hold a comma. A
 * value that is neither, such as "Organisational", stops the run rather than
 * quietly making a person.
 */
export function nameType(entry) {
  const type = (entry.name_type ?? 'Personal').toLowerCase()
  if (type !== 'personal' && type !== 'organizational') {
    throw new Error(
      `.zenodo.json: ${entry.name} has name_type ${entry.name_type}; use Personal or Organizational`,
    )
  }
  return type
}

/** The names of the organisations among the creators and contributors. */
export const organisations = (zenodoJson) =>
  [...(zenodoJson.creators ?? []), ...(zenodoJson.contributors ?? [])]
    .filter((entry) => nameType(entry) === 'organizational')
    .map((entry) => entry.name)

export function depositMetadata({ zenodoJson, version, publicationDate }) {
  const metadata = { ...zenodoJson, version, publication_date: publicationDate }
  for (const key of NOT_LEGACY_METADATA) delete metadata[key]
  for (const key of ['creators', 'contributors']) {
    const people = (metadata[key] ?? [])
      .filter((entry) => nameType(entry) === 'personal')
      .map((entry) => Object.fromEntries(Object.entries(entry).filter(([field]) => field !== 'name_type')))
    if (people.length) metadata[key] = people
    else delete metadata[key]
  }
  if (!metadata.creators) {
    throw new Error('zenodo-deposit: .zenodo.json names no creator the legacy schema can record')
  }
  return { metadata }
}

/** What the webhook used to name the archive, kept stable across the move. */
export const archiveName = (version) => `sstim-v${version}.zip`

/**
 * Refuse a deposit that would be wrong, before touching the network.
 *
 * Publishing is not reversible: a Zenodo version cannot be unpublished, only
 * superseded. These are the three ways the release procedure in
 * static/ontology/README.md can reach this script in a state worth stopping.
 */
export function preflight({ version, parentVersion, tagExists, treeClean }) {
  const problems = []
  if (!tagExists) {
    problems.push(`no tag v${version}: the archive is built from the tag, not the working tree`)
  }
  if (!treeClean) {
    problems.push('the working tree is dirty: commit or stash before depositing')
  }
  if (parentVersion && parentVersion === version) {
    problems.push(
      `the record already publishes ${version}: depositing again would add a second ` +
        'version with the same number, not correct the first',
    )
  }
  return problems
}

/** Build the archive from the tag, not the working tree. */
export function buildArchive(version, outDir) {
  const tag = `v${version}`
  const out = resolve(outDir, archiveName(version))
  execFileSync('git', ['archive', '--format=zip', `--prefix=sstim-${tag}/`, '-o', out, tag], {
    cwd: ROOT,
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  return out
}

async function api(path, { token, method = 'GET', body, headers = {} } = {}) {
  const url = path.startsWith('http') ? path : `${API}${path}`
  const response = await fetch(url, {
    method,
    headers: {
      'User-Agent': USER_AGENT,
      Authorization: `Bearer ${token}`,
      ...(body && !(body instanceof Uint8Array) ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body instanceof Uint8Array ? body : body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) {
    throw new Error(`zenodo-deposit: ${method} ${url} → ${response.status} ${await response.text()}`)
  }
  return response.status === 204 ? null : response.json()
}

/**
 * The five calls, in order. Step 3 is the one that is easy to forget and hard to
 * undo: `newversion` inherits a snapshot of the previous version's files, so the
 * old archive must be removed or the new release ships both.
 */
export const PLAN = [
  ['POST', '/deposit/depositions/{parent}/actions/newversion', 'returns the parent; the draft is at links.latest_draft'],
  ['GET', '{latest_draft}', 'read the draft id, its bucket and its inherited files'],
  ['DELETE', '/deposit/depositions/{draft}/files/{inherited}', 'drop the inherited archive so the version carries one file'],
  ['PUT', '{bucket}/{archive}', 'upload the new archive'],
  ['PUT', '/deposit/depositions/{draft}', 'set metadata from .zenodo.json plus version and publication_date'],
  ['POST', '/deposit/depositions/{draft}/actions/publish', 'mint the version DOI; the concept DOI is unchanged'],
]

async function main() {
  const argv = process.argv.slice(2)
  const arg = (name) => {
    const i = argv.indexOf(`--${name}`)
    return i === -1 ? undefined : argv[i + 1]
  }
  const publish = argv.includes('--publish')
  const zenodoJson = JSON.parse(read('.zenodo.json'))
  const { id: parent, doi: parentDoi } = parentRecordId(read('static/ontology/void.ttl'))
  const version = arg('version') ?? read('CITATION.cff').match(/^version:\s*(.+)$/m)?.[1]?.trim()
  const publicationDate =
    arg('date') ?? read('CITATION.cff').match(/^date-released:\s*(.+)$/m)?.[1]?.trim()

  if (!version) throw new Error('zenodo-deposit: pass --version, or set it in CITATION.cff')

  // Built before anything touches the network, so a file the legacy schema
  // cannot carry stops the run here, not after a draft exists.
  const payload = depositMetadata({ zenodoJson, version, publicationDate })
  const heldBack = organisations(zenodoJson)

  console.log(`zenodo-deposit: ${zenodoJson.title}`)
  console.log(`  version        ${version} (${publicationDate})`)
  console.log(`  builds on      ${parentDoi} (record ${parent})`)
  console.log(`  archive        ${archiveName(version)}`)
  console.log(`  supplement to  ${zenodoJson.related_identifiers?.find((r) => r.relation === 'isSupplementTo')?.identifier}`)
  if (heldBack.length) {
    console.log(`  held back      ${heldBack.join(', ')} (organisations; the sync adds them)`)
  }

  const tagExists = (() => {
    try {
      execFileSync('git', ['rev-parse', '--verify', `refs/tags/v${version}`], {
        cwd: ROOT,
        stdio: 'ignore',
      })
      return true
    } catch {
      return false
    }
  })()
  const treeClean =
    execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).trim() === ''
  // The published version, read from the record rather than from our own files.
  //
  // This used to be `void.ttl`'s `dcat:version`, and by the time the procedure
  // reaches this script that value *is* the release being deposited:
  // `release-prepare` bumps it at step 3, and the deposit is step 11. So the
  // guard compared 0.17.0 against 0.17.0 and blocked every release it was meant
  // to protect, which is the shape of gate the README warns about — one that is
  // wrong for weeks and can only be found by pretending to release.
  //
  // `dct:hasVersion` still names the *previous* release's DOI at this point,
  // because step 12 carries the new one in only after the deposit succeeds. That
  // record is the parent, so ask it what version it published. A network failure
  // leaves the check unarmed rather than blocking: the other two preflight
  // conditions, a missing tag and a dirty tree, are the ones that must never be
  // skipped, and both are local.
  let parentVersion
  try {
    const record = await fetch(`https://zenodo.org/api/records/${parent}`, { headers: { 'User-Agent': USER_AGENT } })
    if (record.ok) parentVersion = (await record.json())?.metadata?.version?.replace(/^v/, '')
  } catch {
    parentVersion = undefined
  }
  const problems = preflight({ version, parentVersion, tagExists, treeClean })

  if (!publish) {
    console.log('\n  DRY RUN. Would issue, in order:')
    for (const [method, path, note] of PLAN) console.log(`    ${method.padEnd(6)} ${path}\n           ${note}`)
    console.log('\n  Preflight:')
    if (problems.length === 0) console.log('    ok, nothing blocks a deposit')
    else for (const problem of problems) console.log(`    BLOCKED ${problem}`)
    console.log('\n  Re-run with --publish and ZENODO_TOKEN set to execute.')
    console.log('  Check also that no GitHub webhook is still connected to either')
    console.log('  repository, or the release mints twice.')
    return
  }

  if (problems.length > 0) {
    throw new Error(`zenodo-deposit: refusing to publish\n  - ${problems.join('\n  - ')}`)
  }

  const token = process.env.ZENODO_TOKEN
  if (!token) throw new Error('zenodo-deposit: --publish needs ZENODO_TOKEN')

  const archive = buildArchive(version, process.env.TMPDIR ?? '/tmp')
  console.log(`  built ${archive} (${statSync(archive).size} bytes)`)

  const parentRecord = await api(`/deposit/depositions/${parent}/actions/newversion`, {
    token,
    method: 'POST',
  })
  const draft = await api(parentRecord.links.latest_draft, { token })
  console.log(`  draft ${draft.id}`)

  for (const file of draft.files ?? []) {
    await api(`/deposit/depositions/${draft.id}/files/${file.id}`, { token, method: 'DELETE' })
    console.log(`  dropped inherited ${file.filename}`)
  }

  await api(`${draft.links.bucket}/${archiveName(version)}`, {
    token,
    method: 'PUT',
    body: new Uint8Array(readFileSync(archive)),
    headers: { 'Content-Type': 'application/octet-stream' },
  })
  console.log('  uploaded')

  await api(`/deposit/depositions/${draft.id}`, {
    token,
    method: 'PUT',
    body: payload,
  })

  const published = await api(`/deposit/depositions/${draft.id}/actions/publish`, {
    token,
    method: 'POST',
  })
  console.log(`\n  published ${published.doi}`)
  console.log('\n  Now carry the DOI into the three files that name it, in this order:')
  console.log(`    void.ttl                          dct:hasVersion <https://doi.org/${published.doi}>`)
  console.log(`    CITATION.cff                      doi: ${published.doi}`)
  console.log(`    src/ui/entrance/releaseMetadata.js VERSION_DOI = '${published.doi}'`)
  console.log('  then `make truth-audit`, which fails until all three agree, and')
  console.log(`  \`node scripts/release-open-dev.mjs\` to reopen the mutable line.`)
  console.log('\n  Then `make zenodo-sync PUBLISH=1`. This deposit could not send the')
  console.log('  three-licence rights block or the software custom fields, so the record')
  console.log('  currently says CC BY 4.0 alone. The sync restores them.')
  if (heldBack.length) {
    console.log(`  It also adds ${heldBack.join(', ')}, which the deposit left out because`)
    console.log('  the legacy schema would have recorded an organisation as a person.')
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  main().catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
