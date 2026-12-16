#!/usr/bin/env node
// Write the sensory stimulation directory as JSON beside its page:
// <dist>/ecosystem/directory/index.json (model sstim-ecosystem-directory-v1).
//
// The content comes from src/ui/ecosystem/directoryFeed.js; this script only
// supplies the committed implementation records and the site root. It runs
// after `vite build`, whose prerender has already SHACL-validated the same
// records for their profile pages (profileSources.server.js), so a record that
// fails validation never reaches this file: the build stops first.
//
// Links are absolute where the build knows where it will be served
// (SSTIM_CANONICAL_BASE, as the Pages workflow sets it, or the origin
// gen-discovery derives), and mount-relative otherwise.
//
// Usage:  node scripts/gen-directory-feed.mjs [distDir]

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildDirectoryFeed, DIRECTORY_FEED_PATH } from '../src/ui/ecosystem/directoryFeed.js'
import { parseImplementationRecords } from '../src/ui/ecosystem/implementationRecords.js'
import { resolveOrigin } from './gen-discovery.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const IMPLEMENTATIONS = 'static/ontology/instances/implementations/implementations.ttl'

/** The application root the feed's links start from, always ending in `/`. */
export function resolveSiteRoot(env = process.env) {
  const canonical = env.SSTIM_CANONICAL_BASE?.trim()
  if (canonical) return canonical.endsWith('/') ? canonical : `${canonical}/`
  const base = (env.SSTIM_BASE_PATH ?? '').replace(/\/+$/, '')
  const origin = resolveOrigin(env)
  return `${origin ?? ''}${base}/`
}

export function writeDirectoryFeed(distDir, env = process.env) {
  const records = parseImplementationRecords(readFileSync(join(ROOT, IMPLEMENTATIONS), 'utf8'))
  const feed = buildDirectoryFeed({ records, siteRoot: resolveSiteRoot(env) })
  const target = join(distDir, DIRECTORY_FEED_PATH)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, `${JSON.stringify(feed, null, 2)}\n`)
  return { target, feed }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const distDir = resolve(ROOT, process.argv[2] ?? 'dist')
  const { target, feed } = writeDirectoryFeed(distDir)
  console.log(`directory feed: ${feed.items.length} items (${feed.counts.records} records) -> ${target}`)
}
