import { Parser, Store } from 'n3'
import { RDF, SCHEMA_HTTP as schema, SSTIM_V } from '../../rdf/namespaces.js'
import { select } from '../../rdf/query.js'
import snapshot from './records.ttl?raw'
import query from './match.rq?raw'

export { query, snapshot }

const quads = new Parser({ format: 'text/turtle' }).parse(snapshot)
const records = new Store(quads)
const [article] = records.getSubjects(RDF('type'), schema('Article'), null)
const [original] = records.getObjects(article, schema('about'), null)

export const choices = [
  { label: 'Binaural beats', topic: original },
  { label: 'Monaural beats', topic: SSTIM_V('techMonauralBeats') },
  { label: 'No identifier', topic: null },
]

export const examples = records.getSubjects(RDF('type'), schema('SoftwareSourceCode'), null)
  .map(node => ({
    name: records.getObjects(node, schema('name'), null)[0].value.replace(': web-audio-api example', ''),
    url: records.getObjects(node, schema('url'), null)[0].value,
    topic: records.getObjects(node, schema('about'), null)[0]?.value,
  }))
export const tagged = examples.filter(item => item.topic)
export const guide = records.getObjects(article, schema('url'), null)[0].value

// Each run gets a fresh copy of the snapshot, separate from the Workbench ontology.
// Only the guide’s topic triple can change.
export async function lookup(choice) {
  const store = new Store(quads)
  if (choice.topic !== original) {
    store.removeQuad(article, schema('about'), original)
    if (choice.topic) store.addQuad(article, schema('about'), choice.topic)
  }
  const rows = await select(store, query)
  return rows.map(row => {
    const item = examples.find(example => example.url === row.example.value)
    if (!item || item.topic !== row.topic.value) throw new Error('Unrecognized example')
    return item
  })
}
