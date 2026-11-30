import { describe, expect, it } from 'vitest'
import {
  canonical,
  deflate,
  fromBase64Url,
  inflateBounded,
  linkPayload,
  shortSum,
  toBase64Url,
} from './linkCodec.js'

const MESSAGES = { tooLarge: 'too much', unavailable: 'no compression' }

describe('the shared link codec', () => {
  it('writes one canonical form whatever the key order, and checksums that', async () => {
    expect(canonical({ b: [1, { d: 2, c: 3 }], a: null })).toBe('{"a":null,"b":[1,{"c":3,"d":2}]}')
    const sum = await shortSum({ b: 1, a: 2 })
    expect(sum).toMatch(/^[0-9a-f]{8}$/)
    expect(await shortSum({ a: 2, b: 1 })).toBe(sum)
  })

  it('round-trips every byte through base64url', () => {
    const bytes = Uint8Array.from({ length: 256 }, (_, i) => i)
    const text = toBase64Url(bytes)
    expect(text).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(fromBase64Url(text)).toEqual(bytes)
  })

  it('refuses what base64url never contains instead of decoding it into other bytes', () => {
    for (const mangled of ['ab+c', 'ab/c', 'abc=', 'ab c', 'ab\nc']) {
      expect(() => fromBase64Url(mangled), JSON.stringify(mangled)).toThrow(/not base64url/)
    }
  })

  it('inflates what it deflated, and stops at the cap with the caller\'s message', async () => {
    const text = 'sensory stimulation '.repeat(50)
    const bytes = await deflate(text, MESSAGES.unavailable)
    expect(await inflateBounded(bytes, { limit: text.length, ...MESSAGES })).toBe(text)
    await expect(inflateBounded(bytes, { limit: text.length - 1, ...MESSAGES })).rejects.toThrow('too much')
  })
})

describe('linkPayload', () => {
  const options = { version: 1, maxChars: 100, noun: 'proposal' }

  it('returns the payload of a value in the expected format', () => {
    expect(linkPayload('1.abc', options)).toBe('abc')
  })

  it('refuses a value that is too long before reading any of it', () => {
    const value = `${'9'.repeat(150)}.abc`
    expect(() => linkPayload(value, options)).toThrow('This proposal link is too long to read.')
  })

  it('names a newer format, and never echoes anything that is not a short number', () => {
    expect(() => linkPayload('2.abc', options))
      .toThrow('This proposal link was made by a newer version of SSTIM Workbench (format 2).')
    for (const value of ['abc', '<img src=x>.abc', '12345.abc', '.abc', '1x.abc']) {
      expect(() => linkPayload(value, options), value).toThrow(/^This is not a proposal link\.$/)
    }
    // An older or zero format was never written by any version.
    expect(() => linkPayload('0.abc', options)).toThrow(/^This is not a proposal link\.$/)
  })
})
