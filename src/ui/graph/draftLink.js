// A proposal carried inside a Graph Navigator link: `/graph/#draft=<value>`.
//
// The patch-link model (ADR 0039, Tier 1, src/portability/patchLink.js) applied
// to RDF. A fragment is never sent to a server, so a proposal reaches its reader
// with no hosting, no account and no commit, and nothing about it is public
// until someone makes it so. Nothing in a draft is part of SSTIM: the navigator
// draws it beside the authoritative graph, marked as proposed
// (draftOverlay.js), and it never enters the store that SPARQL and the default
// graph read (CLAUDE.md §5.5).
//
// The same four constraints as the patch link:
//   1. Only the envelope travels: a title, a reason, the Turtle, and how the
//      reader should first see it.
//   2. Size is bounded and failure is clean. Too large is an ordinary result
//      that says so; the file itself can then be attached instead.
//   3. Input is hostile. It is decompressed under a cap and checksummed here,
//      parsed as plain Turtle and nothing else by draftOverlay.js, and only
//      ever rendered as text.
//   4. Round-trip is exact.
//
// The encoding (canonical JSON, checksum, deflate, base64url and the bounded
// inflate) is src/portability/linkCodec.js, shared with patch links.

import {
  canonical, deflate, fromBase64Url, inflateBounded, linkPayload, shortSum, toBase64Url,
} from '../../portability/linkCodec.js'

export const DRAFT_LINK_PARAM = 'draft'
export const DRAFT_LINK_VERSION = 1

/** Longest fragment value produced: the patch link's sharing limit. */
export const MAX_DRAFT_LINK_CHARS = 8000

/** Ceiling on decompressed bytes, against a decompression bomb. */
export const MAX_DRAFT_BYTES = 256 * 1024

const UNAVAILABLE = 'This browser cannot read proposal links.'
const TOO_LARGE = 'This link expands to more data than a proposal may contain.'

// The header a draft file carries: `# key: value` comment lines at its top, so
// the file stays plain Turtle that any parser reads, and the one file serves as
// the thing to edit, to attach, and to put in a link.
const HEADER_KEYS = ['title', 'why', 'select', 'depth']
const LIMITS = { title: 200, why: 1200, select: 512 }

// ── the draft file ──────────────────────────────────────────────────────────

/**
 * Split a draft file into its header and its Turtle.
 *
 * Repeated keys join with a space, so a long reason can span several lines.
 * The header ends at the first line that is not one of the known keys.
 *
 * @param {string} text
 * @returns {{ title: string, why: string, select: string, depth: number|null, turtle: string }}
 */
export function readDraftFile(text) {
  const lines = String(text ?? '').replace(/^﻿/, '').split(/\r?\n/)
  const header = {}
  let index = 0
  for (; index < lines.length; index += 1) {
    const match = /^#\s*([A-Za-z]+)\s*:\s?(.*)$/.exec(lines[index])
    if (!match) break
    const key = match[1].toLowerCase()
    if (!HEADER_KEYS.includes(key)) break
    const value = match[2].trim()
    header[key] = header[key] ? `${header[key]} ${value}` : value
  }
  return normaliseDraft({
    title: header.title,
    why: header.why,
    select: header.select,
    depth: header.depth,
    turtle: lines.slice(index).join('\n'),
  })
}

/** The file a draft came from, header first: what Download gives back. */
export function draftFileText(draft) {
  const header = []
  if (draft.title) header.push(`# title: ${draft.title}`)
  if (draft.why) header.push(`# why: ${draft.why}`)
  if (draft.select) header.push(`# select: ${draft.select}`)
  if (draft.depth) header.push(`# depth: ${draft.depth}`)
  return `${header.join('\n')}${header.length ? '\n' : ''}${draft.turtle}`
}

function clip(value, limit) {
  return typeof value === 'string' ? value.trim().slice(0, limit) : ''
}

function normaliseDraft(draft) {
  const depth = Number(draft?.depth)
  const turtle = typeof draft?.turtle === 'string' ? draft.turtle.trim() : ''
  return {
    title: clip(draft?.title, LIMITS.title),
    why: clip(draft?.why, LIMITS.why),
    select: clip(draft?.select, LIMITS.select),
    depth: depth === 1 || depth === 2 ? depth : null,
    turtle: turtle ? `${turtle}\n` : '',
  }
}

// ── the public surface ──────────────────────────────────────────────────────

/**
 * Encode a draft as a fragment value.
 *
 * @param {{ title?: string, why?: string, select?: string, depth?: number, turtle: string }} input
 * @returns {Promise<{ ok: true, value: string, chars: number }
 *   | { ok: false, reason: 'empty' | 'too-large', chars?: number, limit?: number }>}
 */
export async function encodeDraftLink(input) {
  const draft = normaliseDraft(input)
  if (!draft.turtle) return { ok: false, reason: 'empty' }
  const envelope = { v: DRAFT_LINK_VERSION, sum: await shortSum(draft), draft }
  const value = `${DRAFT_LINK_VERSION}.${toBase64Url(await deflate(canonical(envelope), UNAVAILABLE))}`
  if (value.length > MAX_DRAFT_LINK_CHARS) {
    return { ok: false, reason: 'too-large', chars: value.length, limit: MAX_DRAFT_LINK_CHARS }
  }
  return { ok: true, value, chars: value.length }
}

/**
 * Decode a fragment value back into a draft.
 *
 * Throws with a message fit to show a person on every rejection path. The
 * Turtle is returned unparsed: parsing it is the overlay's job, under its own
 * limits.
 *
 * @param {string} value
 * @returns {Promise<{ title: string, why: string, select: string, depth: number|null, turtle: string }>}
 */
export async function decodeDraftLink(value) {
  if (typeof value !== 'string' || !value) throw new Error('This link carries no proposal.')
  // Length and format first, before anything is decoded (linkPayload).
  const payload = linkPayload(value, {
    version: DRAFT_LINK_VERSION, maxChars: MAX_DRAFT_LINK_CHARS * 4, noun: 'proposal',
  })

  let envelope
  try {
    envelope = JSON.parse(await inflateBounded(fromBase64Url(payload), {
      limit: MAX_DRAFT_BYTES, tooLarge: TOO_LARGE, unavailable: UNAVAILABLE,
    }))
  } catch (error) {
    if (error.message === TOO_LARGE) throw error
    throw new Error('This proposal link is damaged or incomplete.')
  }
  if (envelope?.v !== DRAFT_LINK_VERSION || typeof envelope.draft !== 'object' || envelope.draft === null) {
    throw new Error('This proposal link is damaged or incomplete.')
  }
  const draft = normaliseDraft(envelope.draft)
  if (!draft.turtle) throw new Error('This proposal link carries no statements.')
  if (await shortSum(draft) !== envelope.sum) {
    throw new Error('This proposal link was altered or cut short on the way.')
  }
  return draft
}

/**
 * The draft value in a URL or a bare fragment, or null.
 * @param {string} input a URL, or `location.hash`
 * @returns {string|null}
 */
export function readDraftLinkFrom(input) {
  if (typeof input !== 'string' || !input) return null
  const hashAt = input.indexOf('#')
  if (hashAt === -1 && /^[a-z]+:\/\//i.test(input)) return null
  const fragment = hashAt === -1 ? input : input.slice(hashAt + 1)
  if (!fragment.startsWith(`${DRAFT_LINK_PARAM}=`)) return null
  return new URLSearchParams(fragment).get(DRAFT_LINK_PARAM)
}

/**
 * A shareable Graph Navigator URL for a draft, or why there is not one.
 * @param {object} draft
 * @param {string} graphUrl absolute URL of the Graph Navigator page
 */
export async function buildDraftLink(draft, graphUrl) {
  const encoded = await encodeDraftLink(draft)
  if (!encoded.ok) return encoded
  return {
    ok: true,
    url: `${graphUrl.split('#')[0]}#${DRAFT_LINK_PARAM}=${encoded.value}`,
    chars: encoded.chars,
  }
}
