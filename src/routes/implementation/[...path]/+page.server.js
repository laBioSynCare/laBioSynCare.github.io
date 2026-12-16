import { error } from '@sveltejs/kit'
import { loadProfiles } from '../../../ui/ecosystem/profileSources.server.js'

// One page per committed implementation record (ADR 0075). The path mirrors
// the record's identifier: https://w3id.org/sstim/implementation/biosyncare is
// /implementation/biosyncare/ here, so the page can later become that IRI's
// HTML target without renaming anything.

export async function entries() {
  return (await loadProfiles()).map(profile => ({ path: profile.path }))
}

export async function load({ params }) {
  // A rest parameter keeps the trailing slash that trailingSlash: 'always'
  // adds (`biosyncare/`), so compare without it.
  const path = params.path.replace(/\/+$/, '')
  const profile = (await loadProfiles()).find(candidate => candidate.path === path)
  if (!profile) error(404, 'SSTIM has no implementation record with this identifier')
  return { profile }
}
