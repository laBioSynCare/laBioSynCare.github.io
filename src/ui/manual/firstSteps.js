import { ghBlob } from '../externalLinks.js'
import { RELEASE_VERSION } from '../entrance/releaseMetadata.js'

const binaural = { label: 'Open Binaural Beat Stimulation', href: '/graph/#sstim-v:techBinauralBeats' }
const monaural = { label: 'Open Monaural Beat Stimulation', href: '/graph/#sstim-v:techMonauralBeats' }
const alpha = { label: 'Explore the Alpha frequency band', href: '/graph/#sstim-v:alpha' }
const soundAndLight = { label: 'Try the sound and light example', href: '/manual/first-example/' }

export const FIRST_STEPS = {
  workbench: [
    {
      title: 'Follow a connection from binaural to monaural beats',
      goal: 'See two ways of getting a beat from two tones. In one, the tones go to separate ears. In the other, they are mixed in a single channel.',
      steps: ['Open the binaural entry and read its definition. Follow the connection marked “related” to Monaural Beat Stimulation.', 'Open the monaural entry and find the link back.'],
      links: [binaural, monaural],
    },
    {
      title: 'See what sound and light have in common',
      goal: 'One rate can describe a change in sound level and a change in screen brightness. Follow a short example in your browser.',
      steps: ['Find the rate shared by both channels, then find the frequency that belongs to the sound alone.'],
      links: [soundAndLight],
    },
    {
      title: 'Find out what a study actually played',
      goal: 'See how a research team reported the stimulus, then follow the paper to see where the details came from.',
      steps: ['Open the protocol comparison. Filter by a sense you are curious about and choose a record.', 'Look for the duration, where the stimulus was delivered, and the original source.'],
      links: [{ label: 'Browse reported protocols', href: '/protocols/' }],
    },
  ],
  ontology: [
    {
      title: 'Tell apart three things called Alpha',
      goal: 'Alpha is a named frequency range. Alpha 10 Hz picks a single frequency. Alpha oscillation refers to a rhythm in neural activity.',
      steps: ['Open Alpha and follow its narrower link to Alpha 10 Hz. Then open the oscillation entry and compare the definitions.'],
      links: [alpha, { label: 'Open Alpha 10 Hz', href: '/graph/#sstim-v:alpha10' }, { label: 'Open Alpha oscillation', href: '/graph/#sstim-v:alphaOscillation' }],
    },
    {
      title: 'Share the exact meaning of a term',
      goal: 'Give a colleague the same entry you read, even when your notes use a different language.',
      steps: ['Open Binaural Beat Stimulation and copy its IRI, the web address identifying that term. Compare its available labels in other languages.', 'For a paper or dataset, record the release you consulted as well.'],
      links: [binaural, { label: 'Find a release to cite', href: '/manual/registries/' }],
    },
    {
      title: 'See why a second number can help',
      goal: 'A sound’s rate and its measured level answer different questions. See what changes when a file records both.',
      steps: ['Open the browser example and switch between the two descriptions. The second adds example readings for sound pressure and screen brightness.'],
      links: [soundAndLight],
    },
  ],
  python: [
    {
      title: 'Find a word you heard somewhere',
      goal: 'Search for “binaural beats” and see how SSTIM names the technique. Try “tactile” next to see entries about touch.',
      steps: ['With Python 3.10 or later, run the commands below in your terminal.'],
      language: 'bash',
      code: `python3 -m pip install sstim\nsstim search "binaural beats" --limit 3 --version ${RELEASE_VERSION}\nsstim search tactile --limit 3 --version ${RELEASE_VERSION}`,
      links: [binaural],
    },
    {
      title: 'Read a definition and see what it connects to',
      goal: 'The binaural entry links to Monaural Beat Stimulation and shows what the technique is called in Spanish, Italian and Portuguese.',
      steps: ['Use explain with the short identifier from a search result. Read the definition, then follow the “related” entry for monaural beats.'],
      language: 'bash',
      code: `sstim explain sstim-v:techBinauralBeats --version ${RELEASE_VERSION}\nsstim explain sstim-v:techMonauralBeats --version ${RELEASE_VERSION}`,
      links: [monaural],
    },
    {
      title: 'Count the links on Alpha’s record',
      goal: `SSTIM ${RELEASE_VERSION} lists three narrower terms for Alpha. Count them and print their names. The record also links to a broader category and the collection it belongs to.`,
      steps: ['Run this as a Python script or paste it into a notebook cell after installing sstim. The count is for links listed on this release’s Alpha record.'],
      language: 'python',
      code: `from collections import Counter
import sstim

alpha = sstim.explain("sstim-v:alpha", release="${RELEASE_VERSION}")
counts = Counter(relation for relation, target in alpha.relationships)
print(counts)

for relation, target in alpha.relationships:
    if relation == "narrower":
        print(sstim.explain(target, release=alpha.release).label)`,
      links: [alpha],
    },
  ],
  javascript: [
    {
      title: 'Try a search before setting up Node',
      goal: 'See the same released term records the JavaScript package reads. Search for binaural beats, then compare the way the two tones are delivered with the monaural example.',
      steps: ['Use the browser lookup in the Python guide. It runs the JavaScript client, so the search and link counts match what you can ask for from Node.'],
      links: [{ label: 'Try the browser lookup', href: '/manual/python/#term-lookup' }],
    },
    {
      title: 'Print a tiny glossary',
      goal: 'Get the top few hits for “tactile” to start a glossary about touch. Each result includes a shareable term link.',
      steps: ['In a Node.js 18+ project, install @sstim/core. Save the snippet as glossary.mjs and run node glossary.mjs.'],
      language: 'javascript',
      code: `import { search } from '@sstim/core/terms'

const terms = await search('tactile', { release: '${RELEASE_VERSION}', limit: 3 })
for (const term of terms) {
  console.log(term.label, term.iri)
}`,
      links: [{ label: 'JavaScript package on npm', href: 'https://www.npmjs.com/package/@sstim/core' }],
    },
    {
      title: 'Turn one term into a list of things to explore',
      goal: 'Get the three narrower Alpha terms as data. Give each a heading in a teaching page or follow each link in a browser.',
      steps: ['Run this in the same project. Keep the release with the result so that you can reproduce the list later.'],
      language: 'javascript',
      code: `import { explain } from '@sstim/core/terms'

const alpha = await explain('sstim-v:alpha', { release: '${RELEASE_VERSION}' })
const narrower = alpha.relationships.filter(link => link.relation === 'narrower')
console.log(narrower.length)
console.table(narrower)`,
      links: [alpha],
    },
  ],
  mcp: [
    {
      title: 'Ask a question in the words you already use',
      goal: 'Use a chat assistant to find a released definition and see where it came from.',
      steps: ['In ChatGPT’s plugin directory, search for SSTIM Reference by Renato Fabbri. In Claude, find SSTIM Reference in the directory, or add https://sstim-mcp.netlify.app/mcp as a custom connector and enable it for the chat.', 'Try the question below, then open the two entries to compare the answer with the source.'],
      prompt: 'Use SSTIM Reference to explain binaural and monaural beats to someone new to sound science. In each, where do the two tones go? Give the released term links and the SSTIM release you used.',
      links: [binaural, monaural, { label: 'Claude connector setup', href: 'https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp' }],
    },
    {
      title: 'Ask for a count you can double-check',
      goal: 'See how an assistant handles a question with an exact answer in one released term record.',
      steps: ['Ask for the count and list. Open the source entry to check what the links mean.'],
      prompt: `Open sstim-v:alpha in SSTIM release ${RELEASE_VERSION}. How many narrower links does its record list? Name each and explain the broader link separately. Cite the term and release.`,
      links: [alpha],
    },
    {
      title: 'Make a bilingual glossary entry',
      goal: 'Start a glossary for a lesson or conversation with a real term and its published Portuguese label.',
      steps: ['Ask the assistant to show the wording recorded in SSTIM and add a plain-language explanation in your preferred language.'],
      prompt: 'Find SSTIM’s Binaural Beat Stimulation entry. Show its published English and Portuguese labels and give me a short explanation in Portuguese. Link the source term and name the release.',
      links: [binaural],
    },
  ],
  repository: [
    {
      title: 'Read an example before downloading anything',
      goal: 'See what a shared stimulus description looks like and open the exact file in the repository.',
      steps: ['Open the walkthrough, select a description and expand “Read the Turtle file”. Follow the pinned source link to see how collaborators can return to that same file.'],
      links: [soundAndLight],
    },
    {
      title: 'Find out where to suggest a correction',
      goal: 'Send a maintainer enough information to check a confusing definition or example.',
      steps: ['Save the page or term link and describe what you read, what you expected, and a source that supports the change.', 'Review your draft before submitting it.'],
      links: [{ label: 'Open the contribution guide', href: ghBlob('CONTRIBUTING.md') }, { label: 'Draft a suggestion', href: '/contribute/' }],
    },
  ],
  tools: [
    {
      title: 'Look up something you are curious about',
      goal: 'Start with “binaural beats”, “tactile” or “alpha”. See a definition and count the links in one released record.',
      steps: ['Use the browser lookup. Select a match to see how it connects to other entries.'],
      links: [{ label: 'Look up a term now', href: '/manual/python/#term-lookup' }],
    },
    {
      title: 'See what a sound and a screen can share',
      goal: 'Read the same description a researcher could pass to a colleague. Compare the rate both channels use with the sound’s pitch.',
      steps: ['Open the worked example. Switch between the two versions to see what the added measurements describe.'],
      links: [soundAndLight],
    },
    {
      title: 'Have an assistant explain a term from the source',
      goal: 'Ask a question in ordinary language and get a term link you can check yourself.',
      steps: ['Find the guide for your assistant. Start with the ready-to-use question about binaural and monaural beats.'],
      links: [{ label: 'Try a question in ChatGPT or Claude', href: '/manual/mcp/#first-steps' }],
    },
  ],
  registries: [
    {
      title: 'Find SSTIM in a catalog you already know',
      goal: 'See how BioPortal and Wikidata describe the same project.',
      steps: ['Open either entry and look for the description and links back to the project. In BioPortal, open the classes area to browse terms.'],
      links: [{ label: 'SSTIM in BioPortal', href: 'https://bioportal.bioontology.org/ontologies/SSTIM' }, { label: 'SSTIM in Wikidata', href: 'https://www.wikidata.org/wiki/Q141325360' }],
    },
    {
      title: 'Follow a single idea across reference sites',
      goal: 'See how the SSTIM entry about binaural beats connects to the Wikidata item.',
      steps: ['Open the SSTIM entry and inspect the link marked related match. Open Wikidata to compare what each source covers.'],
      links: [binaural, { label: 'Binaural beats in Wikidata', href: 'https://www.wikidata.org/wiki/Q863539' }],
    },
  ],
}
