import { error } from '@sveltejs/kit'
import { loadProfiles } from '../../../ui/ecosystem/profileSources.server.js'
import { SHOWCASE_PROFILE } from '../../../ui/ecosystem/productProfiles.js'

export async function load() {
  const profiles = await loadProfiles()
  const profile = profiles.find(candidate => candidate.iri === SHOWCASE_PROFILE)
  if (!profile?.reported) error(500, 'The showcase needs a profile with owner-published information')
  return {
    profile,
    others: profiles.filter(candidate => candidate.iri !== SHOWCASE_PROFILE)
      .map(({ label, path, kind, reported }) => ({ label, path, kind, reported: Boolean(reported) })),
  }
}
