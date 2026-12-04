import { createConceptClient, type TermRecord } from '@sstim/mcp/client'

const client = createConceptClient({ timeoutMs: 2000 })
const { latestRelease: release } = await client.listReleases()
const { results } = await client.searchConcepts({ query: 'alpha', release, kind: 'concept' })
const { term } = await client.getConcept({ identifier: results[0].iri, release })
const record: TermRecord = term
const targets: string[] | undefined = record.relationships?.map(link => link.iri)
const comparison = await client.compareConcept({ identifier: term.iri, from: '0.20.0', to: release })
const changedDefinition: unknown = comparison.changes.definitions?.after
// @ts-expect-error The reference client needs an explicit query.
await client.searchConcepts({ kind: 'concept' })
void [targets, changedDefinition]
