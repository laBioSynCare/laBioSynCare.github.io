// Describe a stimulus so someone else can reproduce it, and let the
// description tell you which SSTIM profile it needs.
//
//     npm install @sstim/core
//     node describe-stimulus.mjs          # writes alpha-av.ttl
//
// One 10 Hz signal, rendered as sound and as light. Both channels name the same
// signal, which is the assertion that they deliver the same thing.

import { pathToFileURL } from 'node:url'
import { Stimulus } from '@sstim/core'

// Mint your records under a namespace you control, never under w3id.org/sstim.
const BASE = 'https://example.org/stimuli/alpha-av/'

export function alphaAudiovisual ({ levels = false } = {}) {
  const stimulus = new Stimulus(BASE, { label: 'Ten minutes of 10 Hz stimulation through sound and light' })
  const alpha = stimulus.signal({ hz: 10 })
  // The 200 Hz is the tone being modulated, not the rate: the rate is the
  // signal's, which is why the signal is its own node.
  stimulus.channel('Audio channel, headphones', {
    signal: alpha, seconds: 600, carrierHz: 200, splDb: levels ? 60 : null
  })
  stimulus.channel('Visual channel, screen', { signal: alpha, seconds: 600, luminance: levels ? 100 : null })
  return stimulus
}

// `resolve` goes to validation: the tests pass `manifest` to stay offline.
export async function main (path = 'alpha-av.ttl', resolve = {}) {
  const plain = alphaAudiovisual()
  console.log('rates, durations and a carrier need', plain.profile)
  console.log('adding sound pressure and luminance needs', alphaAudiovisual({ levels: true }).profile)

  // write() validates first, against that profile, and writes nothing if it fails.
  const report = await plain.write(path, resolve)
  console.log(String(report))
  return report
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
