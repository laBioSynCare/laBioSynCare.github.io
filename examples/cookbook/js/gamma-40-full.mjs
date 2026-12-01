// A 40 Hz audiovisual stimulus in the Full profile: for every channel, what is
// perceived, what carries it, where it meets the body, and how the signal is
// rendered onto which parameter.
//
//     npm install @sstim/core
//     node gamma-40-full.mjs
//
// It describes the stimulus and nothing else. Whether 40 Hz stimulation does
// anything is a separate claim with its own evidence, which SSTIM records
// apart. A 40 Hz flicker also flashes far more often than the three times a
// second that WCAG 2.3.1 allows, unless it stays below that criterion's general
// and red flash thresholds. Describing it is what a description standard is
// for; delivering it is a different decision:
// https://github.com/w3c-cg/sstim/blob/main/docs/technical/PHOTOSENSITIVITY_SAFETY.md
//
// In JavaScript a Full result is PARTIAL: SHACL-SPARQL constraints are not
// evaluated. The Python client evaluates them; both emit the same triples.

import { pathToFileURL } from 'node:url'
import { Stimulus } from '@sstim/core'

const BASE = 'https://example.org/stimuli/gamma-40/'

export function gamma40 () {
  const stimulus = new Stimulus(BASE, { label: 'One hour of 40 Hz stimulation through sound and light' })
  const gamma = stimulus.signal({ hz: 40, shape: 'square' })
  stimulus.channel('Tone, speakers', {
    signal: gamma, seconds: 3600, carrierHz: 1000, splDb: 60,
    modality: 'auditory', medium: 'air-conducted-sound', placement: 'ears',
    parameter: 'amplitude', mechanism: 'amplitude-modulation'
  })
  stimulus.channel('Light, LED panel', {
    signal: gamma, seconds: 3600, luminance: 50,
    modality: 'visual', medium: 'visual-light', placement: 'eyes',
    parameter: 'luminance', mechanism: 'direct-presentation'
  })
  return stimulus
}

export async function main (resolve = {}) {
  const stimulus = gamma40()
  console.log(stimulus.toTurtle())
  const report = await stimulus.validate(resolve)
  console.log(String(report))
  return report
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
