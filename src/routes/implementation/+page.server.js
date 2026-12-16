import { loadProfiles } from '../../ui/ecosystem/profileSources.server.js'

// Every committed implementation record, in name order and nothing else: the
// parent of the /implementation/{id}/ pages, so a shortened address lands on a
// list rather than a 404, and the neutral place to link "all product records".

export async function load() {
  return {
    profiles: (await loadProfiles()).map(({ iri, label, path, kind, description, platforms, organization, partOf, reported, directoryEntry }) => ({
      iri,
      label,
      path,
      kind,
      description,
      platforms,
      organization: organization?.name ?? null,
      partOf: partOf?.label ?? null,
      reported: reported ? { checked: reported.checked, review: reported.review.label } : null,
      listed: Boolean(directoryEntry),
    })),
  }
}
