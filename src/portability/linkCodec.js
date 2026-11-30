// The encoding behind both share-by-link formats (ADR 0039, Tier 1): a patch in
// Patch Studio's `#patch=` (patchLink.js) and a proposal in the Graph
// Navigator's `#draft=` (src/ui/graph/draftLink.js). One copy, so a fix to how
// hostile input is handled reaches both.
//
// A link value is `<format>.<payload>`: the format number, then the canonical
// JSON envelope, deflated and base64url-encoded. What each format puts in the
// envelope, and how it validates what comes out, stays with that format.
// Messages a person reads name the format's own noun, so each module keeps its
// own wording.

const COMPRESSION_FORMAT = 'deflate-raw'

/** Stable stringify, so the checksum does not depend on key insertion order. */
export function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null'
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  const keys = Object.keys(value).sort()
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Short integrity tag over a value's canonical form.
 *
 * Eight hex characters, not sixty-four: this detects the truncation and
 * paste-mangling a URL actually suffers, and it is not a security boundary.
 * The checksum travels beside the data it describes, so anyone who can alter
 * one can alter the other. Validation, not the checksum, is what makes a
 * received value safe.
 */
export async function shortSum(value) {
  return (await sha256Hex(canonical(value))).slice(0, 8)
}

/** base64url: URL-safe alphabet, no padding. */
export function toBase64Url(bytes) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/**
 * The inverse. Anything outside the alphabet toBase64Url writes is refused
 * rather than passed to atob, which would silently skip whitespace and accept
 * the standard alphabet's `+` and `/`, decoding a mangled link into different
 * bytes instead of failing.
 */
export function fromBase64Url(text) {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error('not base64url')
  const normalised = text.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalised + '='.repeat((4 - (normalised.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function assertCompressionAvailable(message) {
  if (typeof CompressionStream !== 'function' || typeof DecompressionStream !== 'function') {
    throw new Error(message)
  }
}

/**
 * @param {string} text
 * @param {string} unavailable the message when this browser cannot compress
 */
export async function deflate(text, unavailable) {
  assertCompressionAvailable(unavailable)
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream(COMPRESSION_FORMAT))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

/**
 * Inflate with a hard output ceiling.
 *
 * Reads chunk by chunk and aborts the moment the running total exceeds the cap,
 * so a decompression bomb costs one chunk rather than the whole expansion.
 *
 * @param {Uint8Array} bytes
 * @param {{ limit: number, tooLarge: string, unavailable: string }} options
 *   the cap in bytes, and the messages for exceeding it and for a browser
 *   that cannot decompress
 */
export async function inflateBounded(bytes, { limit, tooLarge, unavailable }) {
  assertCompressionAvailable(unavailable)
  const reader = new Blob([bytes]).stream()
    .pipeThrough(new DecompressionStream(COMPRESSION_FORMAT))
    .getReader()

  const chunks = []
  let total = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.length
      if (total > limit) {
        await reader.cancel()
        throw new Error(tooLarge)
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock?.()
  }

  const out = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.length
  }
  return new TextDecoder().decode(out)
}

/**
 * Check a link value's frame and return its payload, before any of it is
 * decoded.
 *
 * Length is checked first, so a hostile value is refused before anything else
 * is done with it, and the format is echoed back only when it is a short
 * number, so a message can never repeat whatever a link carried.
 *
 * @param {string} value `<format>.<payload>`
 * @param {{ version: number, maxChars: number, noun: string }} options the
 *   format this module reads, the longest value it will read, and what to
 *   call the link in a message (`patch`, `proposal`)
 * @returns {string} the payload
 */
export function linkPayload(value, { version, maxChars, noun }) {
  if (value.length > maxChars) throw new Error(`This ${noun} link is too long to read.`)
  const separator = value.indexOf('.')
  const format = separator === -1 ? '' : value.slice(0, separator)
  if (!/^\d{1,4}$/.test(format)) throw new Error(`This is not a ${noun} link.`)
  if (Number(format) > version) {
    throw new Error(`This ${noun} link was made by a newer version of SSTIM Workbench (format ${format}).`)
  }
  if (Number(format) !== version) throw new Error(`This is not a ${noun} link.`)
  return value.slice(separator + 1)
}
