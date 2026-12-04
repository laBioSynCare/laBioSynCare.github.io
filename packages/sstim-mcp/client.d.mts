export type TermKind = 'class' | 'property' | 'concept'

export interface ReleaseEntry {
  version: string
  count: number
  path: string
}

export interface TermLiteral {
  value: string
  language?: string
  datatype?: string
}

export interface TermSource {
  module: string
  source: string
  graph?: string
  sha256?: string
}

export interface TermRecord {
  iri: string
  curie: string
  kind: TermKind
  version: string
  module: string
  deprecated: boolean
  label: string
  labels: TermLiteral[]
  definitions?: TermLiteral[]
  alternativeLabels?: TermLiteral[]
  scopeNotes?: TermLiteral[]
  notations?: TermLiteral[]
  relationships?: { relation: string; iri: string }[]
  sources: TermSource[]
}

export interface SearchMatch {
  iri: string
  curie: string
  label: string
  kind: TermKind
  module: string
  deprecated: boolean
  definition?: string
  detailUrl: string
}

export interface ConceptClient {
  listReleases(): Promise<{ latestRelease: string; releases: ReleaseEntry[]; api: string }>
  searchConcepts(options: {
    query: string
    release?: string
    kind?: TermKind
    limit?: number
    includeDeprecated?: boolean
  }): Promise<{ release: string; query: string; totalMatches: number; results: SearchMatch[] }>
  getConcept(options: { identifier: string; release?: string }): Promise<{
    release: string
    term: TermRecord
    detailUrl: string
    license: string
  }>
  compareConcept(options: { identifier: string; from: string; to?: string }): Promise<{
    iri: string
    curie: string
    from: string
    to: string
    status: 'added' | 'removed' | 'changed' | 'unchanged'
    changes: Record<string, { before: unknown; after: unknown }>
    license: string
  }>
  prepareFeedback(options?: { identifier?: string; release?: string }): Promise<{
    url: string
    iri?: string
    release?: string
    notice: string
  }>
}

export const DEFAULT_API_BASE: string
export function resolveApiBase(value?: string | URL): URL
export function createConceptClient(options?: {
  apiBase?: string | URL
  fetchImpl?: typeof globalThis.fetch
  timeoutMs?: number
}): ConceptClient
