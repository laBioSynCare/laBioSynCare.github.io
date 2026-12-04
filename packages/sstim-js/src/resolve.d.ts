export type Profile = 'kernel' | 'core' | 'core-plus' | 'full'

export interface ResolveOptions {
  version?: string | null
  manifest?: string | null
  offline?: boolean
}

export interface ProfileModule {
  id: string
  url: string
  sha256: string
  graphIri: string | null
  isShapes: boolean
}

export interface ClosureFields {
  profile: Profile
  version: string
  status: string
  modules: ProfileModule[]
  source: string
  localRoot?: string | null
}

export class Closure {
  constructor(fields: ClosureFields)
  profile: Profile
  version: string
  status: string
  modules: ProfileModule[]
  source: string
  localRoot: string | null
  get shapeModules(): ProfileModule[]
  get semanticModules(): ProfileModule[]
  get versionIri(): string
  get isDevelopment(): boolean
  read(options?: { offline?: boolean }): Promise<Record<string, string>>
}

export class SstimError extends Error {
  constructor(message: string)
}

export const STABLE_IRI: string
export const TERM_NAMESPACE: string
export function cacheDir(): Promise<string | null>
export function latestRelease(): Promise<string>
export function resolveProfile(profile?: Profile, options?: ResolveOptions): Promise<Closure>
