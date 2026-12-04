import type { Quad } from '@rdfjs/types'
import type { Closure, Profile, ResolveOptions } from './resolve.js'

export interface ValidateOptions extends ResolveOptions {
  profile?: Profile
  closure?: Closure | null
}

export interface ReportFields {
  source?: string
  profile?: Profile
  version?: string
  versionIri?: string
  conforms?: boolean
  violations?: string[]
  undefined?: string[]
  minted?: string[]
  unevaluated?: number
  developmentLine?: boolean
}

export class Report {
  constructor(fields?: ReportFields)
  source: string
  profile?: Profile
  version?: string
  versionIri?: string
  conforms: boolean
  violations: string[]
  undefined: string[]
  minted: string[]
  unevaluated: number
  developmentLine: boolean
  get ok(): boolean
  get partial(): boolean
  toString(): string
}

export function parseTurtle(turtle: string): Quad[]
export function validate(data: string | URL | readonly Quad[], options?: ValidateOptions): Promise<Report>
