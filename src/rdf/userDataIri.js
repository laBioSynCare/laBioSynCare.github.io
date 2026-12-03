// Identifiers for data that users create (ADR 0074).
//
// https://w3id.org/sstim names what SSTIM's curator publishes and nothing else.
// A note, a session record or an exported patch belongs to whoever made it, in
// whatever deployment they used, so it is never minted there, under any
// implementation's path either. By default it gets an identifier that needs no
// namespace authority at all: a urn:uuid.
//
// The UUID is name-based, so the same record always gets the same identifier,
// on any deployment and after a move between deployments: RFC 9562 UUIDv8,
// built from SHA-256 as its Appendix B.2 shows. The record's own stable key
// (an annotation's id, a pseudonymous owner) is the name, prefixed by the kind
// of thing it names so that two kinds can never share an identifier.
//
// Dependency-free on purpose: no N3, no namespace map, so any module can use it.

/** Fixed, random namespace for SSTIM Workbench user data. Never change it. */
export const USER_DATA_UUID_NAMESPACE = 'c658d55a-68d6-4263-a9a1-33e4541835b5'

function uuidBytes(uuid) {
  const hex = uuid.replace(/-/g, '')
  return Uint8Array.from({ length: 16 }, (_, i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16))
}

function formatUuid(bytes) {
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

/**
 * A stable urn:uuid for one user-data record.
 *
 * @param {string} kind  what is named, e.g. 'annotation', 'agent'
 * @param {string} key   the record's own stable key within that kind
 * @returns {Promise<string>}
 */
export async function userDataIri(kind, key) {
  if (typeof kind !== 'string' || !kind || typeof key !== 'string' || !key) {
    throw new Error('userDataIri needs a kind and a key.')
  }
  const name = new TextEncoder().encode(`${kind}:${key}`)
  const input = new Uint8Array(16 + name.length)
  input.set(uuidBytes(USER_DATA_UUID_NAMESPACE), 0)
  input.set(name, 16)
  const digest = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', input))
  const bytes = digest.slice(0, 16)
  bytes[6] = (bytes[6] & 0x0f) | 0x80 // version 8
  bytes[8] = (bytes[8] & 0x3f) | 0x80 // RFC 9562 variant
  return `urn:uuid:${formatUuid(bytes)}`
}
