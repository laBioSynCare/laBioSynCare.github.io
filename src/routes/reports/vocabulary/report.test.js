import { expect, it } from 'vitest'
import { GET } from './+server.js'
import { RELEASE_DATE, RELEASE_VERSION, VERSION_IRI } from '../../../ui/entrance/releaseMetadata.js'

it('names the current release, with no placeholder left', async () => {
  const text = (await GET().text()).replace(/\s+/g, ' ')
  expect(text).toContain(`The current release is ${RELEASE_VERSION}, published on ${RELEASE_DATE} and identified by <a href="${VERSION_IRI}">`)
  expect(text).not.toMatch(/%[A-Z_]+%/)
})
