import type { Quad } from '@rdfjs/types'
import { parseTurtle, resolveProfile, validate, type Report } from '@sstim/core'
import { Stimulus } from '@sstim/core/session'
import { explain, search, type Match } from '@sstim/core/terms'

const matches: Match[] = await search('alpha', { kind: 'concept' })
const term = await explain(matches[0].iri)
const targets: string[] = term.relationships.map(link => link.iri)

const stimulus = new Stimulus('https://example.org/example/', { label: 'Example' })
const signal = stimulus.signal({ hz: 10 })
stimulus.channel('Screen', { signal, luminance: 100 })
const quads: Quad[] = parseTurtle(stimulus.toTurtle())
const closure = await resolveProfile(stimulus.profile)
const report: Report = await validate(quads, { closure })

// @ts-expect-error Search accepts a documented term kind.
await search('alpha', { kind: 'glossary' })
// @ts-expect-error Both range bounds are required when a point rate is absent.
stimulus.signal({ hzMin: 5 })
void [targets, report]
