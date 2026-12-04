export type TermKind = 'class' | 'property' | 'concept'

export interface TermOptions {
  release?: string | null
  api?: string
  fetch?: typeof globalThis.fetch
}

export interface SearchOptions extends TermOptions {
  kind?: TermKind | null
  limit?: number
  includeDeprecated?: boolean
}

export interface Match {
  iri: string
  curie: string
  label: string
  kind: TermKind
  module: string
  deprecated: boolean
  release: string
  definition: string | null
}

export interface Relationship {
  relation: string
  iri: string
}

export interface Term extends Match {
  labels: Record<string, string | undefined>
  definitions: Record<string, string | undefined>
  scopeNotes: Record<string, string | undefined>
  notations: string[]
  relationships: Relationship[]
}

export const API: string
export const KINDS: TermKind[]
export function search(query: string, options?: SearchOptions): Promise<Match[]>
export function explain(term: string, options?: TermOptions): Promise<Term>
export function formatMatch(match: Match): string
export function formatTerm(term: Term): string
