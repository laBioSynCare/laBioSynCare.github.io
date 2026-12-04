import type { Quad } from '@rdfjs/types'
import type { Profile } from './resolve.js'
import type { Report, ValidateOptions } from './validate.js'

type Regime = 'determinate' | 'stochastic' | 'adaptive'
type Shape = 'sine' | 'square' | 'triangle' | 'sawtooth' | 'noise' | 'envelope'
type Instant = string | Date
type Rate = { hz: number; hzMin?: null; hzMax?: null } |
  { hz?: null; hzMin: number; hzMax: number }
type Mechanism = 'amplitude-modulation' | 'frequency-modulation' |
  'monaural-beat' | 'binaural-beat' | 'direct-presentation'
type RenderedParameter = 'amplitude' | 'frequency' | 'luminance' | 'size' |
  'spatial-position' | 'vibration-intensity'

export interface SessionOptions {
  label: string
  duration: number
  masterVolume: number
  timing: 'audio-hardware' | 'monotonic-substitute'
  clock: number
  startedAt?: Instant | null
  created?: Instant | null
  masterBrightness?: number | null
  reproducibility?: 'identical-rendering' | 'equivalent-signal' | 'equivalent-presentation'
  digest?: string | null
  digestAlgorithm?: string | null
  stimulusLabel?: string | null
  regime?: Regime
}

export interface ChannelRendering {
  modality: string
  medium: string | readonly string[]
  placement: string | readonly string[]
  parameter: RenderedParameter
  mechanism: Mechanism
}

export interface SessionChannel extends ChannelRendering {
  signal: Signal
  carrierHz?: number | null
}

export type SessionEvent = 'playback-start' | 'playback-pause' | 'playback-resume' |
  'playback-stop' | 'engine-fallback' | 'safety-limit-applied' | 'parameter-changed'

type ChangedParameter = 'level' | 'carrier-frequency' | 'modulation-frequency' |
  'duty-cycle' | 'phase-offset'

export interface StimulusOptions {
  label: string
  regime?: Regime
  description?: string | null
}

export type StimulusChannel = {
  signal: Signal
  seconds?: number | null
  carrierHz?: number | null
  splDb?: number | null
  luminance?: number | null
} & (ChannelRendering | { [Key in keyof ChannelRendering]?: null })

type StimulusValidation = Omit<ValidateOptions, 'profile'> & { profile?: Profile | null }

export const CONTROLLED: Record<
  'timing' | 'reproducibility' | 'event' | 'change' | 'shape' | 'parameter' |
  'mechanism' | 'modality' | 'perceived' | 'medium' | 'placement',
  Record<string, string>
>

export class Signal {
  constructor(index: number, hzMin: number, hzMax: number, shape: Shape | null, label: string)
  readonly index: number
  readonly hzMin: number
  readonly hzMax: number
  readonly shape: Shape | null
  readonly label: string
}

export class Session {
  constructor(base: string, options: SessionOptions)
  signal(options: Rate & { shape: Shape; label?: string | null }): Signal
  channel(label: string, options: SessionChannel): void
  event(kind: SessionEvent, options: {
    at: number
    parameter?: ChangedParameter | null
    before?: number | null
    after?: number | null
  }): void
  close(options: { at: number; completed: boolean; endedAt?: Instant | null; delivered?: number | null }): void
  quads(): Quad[]
  toTurtle(): string
  validate(options?: ValidateOptions): Promise<Report>
  write(path: string | URL, options?: ValidateOptions): Promise<Report>
}

export class Stimulus {
  constructor(base: string, options: StimulusOptions)
  signal(options: Rate & { shape?: Shape | null; label?: string | null }): Signal
  channel(label: string, options: StimulusChannel): void
  get profile(): 'core' | 'core-plus' | 'full'
  quads(): Quad[]
  toTurtle(): string
  validate(options?: StimulusValidation): Promise<Report>
  write(path: string | URL, options?: StimulusValidation): Promise<Report>
}
