// What a document names has to exist: the make targets, npm scripts, repository
// paths and headings it sends a reader to, the package versions it tells them to
// install, and the number of tools it says each server has.
//
// `truth-audit.mjs` runs these over the tracked Markdown. They are functions of
// their arguments so that each can be tested against a text that is wrong.

// Records of a date, or plans: they may name what is gone or not yet written.
export const isArchive = (file) => file === 'CHANGELOG.md' || file === 'docs/DELIVERED.md' ||
  /^docs\/decisions\/\d/.test(file) || file.startsWith('docs/ontology/reviews/')
const isPlan = (file) => file === 'TODO.md' || file === 'ROADMAP.md'

const TOP = /^(?:src|static|docs|scripts|packages|plugins|services|examples|test|tests|nix|papers|hooks|schemas|\.github|\.cursor)\//

/** Paths a living document names on purpose although this repository has no such file. */
export const ABSENT_ON_PURPOSE = {
  'CLAUDE.md': {
    'src/rdf/validate.js': 'planned, and said to be',
    'schemas/': 'named as the wrong place',
    'tests/': 'planned, and said to be',
    'hooks/pre-commit': 'planned, and said to be',
  },
  'CONTRIBUTING.md': { 'hooks/': 'planned, and said to be' },
  'docs/README.md': { 'docs/credentials/': 'private', 'docs/funding/': 'private' },
  'docs/ecosystem/ADOPTION.md': { 'src/cli.js': "another project's file" },
  'docs/ecosystem/ADOPTION_SNAPSHOT.md': { '.github/workflows/adoption.yml': 'in the private traffic repository' },
  'docs/ecosystem/USAGE_SIGNALS.md': { 'examples/catalog.js': "another project's file" },
  'docs/ecosystem/WORKBENCH_PRESENCE.md': { 'scripts/corpus/targets.json': "another project's file" },
  'docs/ecosystem/w3id/README.md': { '.github/PULL_REQUEST_TEMPLATE.md': "w3id.org's own file" },
  'docs/ontology/INBOUND_REFERENCES.md': { 'docs/credentials/wikidata.md': 'private' },
  'docs/ontology/REGISTRY_SUBMISSIONS.md': {
    'docs/credentials/bioportal.md': 'private',
    'docs/credentials/lovportal.md': 'private',
    'docs/credentials/': 'private',
    'docs/funding/': 'private',
    'src/bioregistry/data/bioregistry.json': "Bioregistry's own file",
    'src/bioregistry/gh/new_prefix.py': "Bioregistry's own file",
    '.github/workflows/new_prefix_pr.yml': "Bioregistry's own file",
  },
  'docs/ontology/WIKIDATA_CONTRIBUTION.md': {
    'docs/funding/FUNDING_LANDSCAPE.md': 'private',
    'docs/credentials/wikidata.md': 'private',
  },
  'docs/technical/VISUAL_ENGINE_ARCHITECTURE.md': { 'src/engines/visual/phaseMapping.js': 'planned' },
  'packages/sstim-mcp/README.md': { '.cursor/mcp.json': "in the reader's own project" },
  'src/README.md': { 'src/core/ProtocolRunner.js': 'planned', 'src/rdf/export.js': 'planned' },
}

const isFence = (line) => /^\s*(?:```|~~~)/.test(line)

/** Each line with its number and whether it lies inside a fenced block. */
function* numbered(text) {
  let fenced = false
  for (const [index, line] of text.split('\n').entries()) {
    if (isFence(line)) fenced = !fenced
    yield { line, number: index + 1, fenced }
  }
}

/** The fragment GitHub gives a heading. */
export function slug(heading) {
  return heading
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/[`*]/g, '')
    .replace(/(?<![\p{L}\p{N}_])_([^_]+)_(?![\p{L}\p{N}_])/gu, '$1')
    .trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\p{Pc} -]/gu, '').replaceAll(' ', '-')
}

export function anchors(text) {
  const seen = new Map()
  const found = new Set()
  for (const { line, fenced } of numbered(text)) {
    if (fenced) continue
    const heading = line.match(/^ {0,3}#{1,6}\s+(.*?)\s*#*\s*$/)
    if (heading) {
      const name = slug(heading[1])
      const count = seen.get(name) ?? 0
      seen.set(name, count + 1)
      found.add(count ? `${name}-${count}` : name)
    }
    for (const [, id] of line.matchAll(/(?:id|name)="([^"]+)"/g)) found.add(id)
  }
  return found
}

function join(directory, path) {
  const parts = directory ? directory.split('/') : []
  for (const part of path.split('/')) {
    if (part === '..') parts.pop()
    else if (part && part !== '.') parts.push(part)
  }
  return parts.join('/')
}

/** Make targets, npm scripts, headings and split links in one document. */
export function brokenReferences(file, text, { targets, scripts, textOf }) {
  const problems = []
  const folder = file.split('/').slice(0, -1).join('/')
  for (const { line, number, fenced } of numbered(text)) {
    for (const [, path, fragment] of line.matchAll(/\]\(([^)\s#]*)#([^)\s]+)\)/g)) {
      if (/^(?:https?:|mailto:|\/\/)/.test(path)) continue
      const target = path ? join(folder, path) : file
      const body = target.endsWith('.md') ? textOf(target) : null
      if (body != null && !anchors(body).has(fragment.toLowerCase())) {
        problems.push([number, `no heading for #${fragment} in ${target}`])
      }
    }
    if (isArchive(file)) continue
    const commands = fenced ? line.matchAll(/(?:^|[\s(`&;])make ([a-z][a-z0-9-]+)\b/g) : line.matchAll(/`make ([a-z][a-z0-9-]+)\b/g)
    for (const [, name] of commands) {
      if (!targets.has(name)) problems.push([number, `the Makefile has no target ${name}`])
    }
    for (const [, name] of line.matchAll(/npm run ([a-z][a-z0-9:-]+)/g)) {
      if (!scripts.has(name)) problems.push([number, `package.json has no script ${name}`])
    }
  }
  // A link broken between its text and its address renders as plain text.
  const prose = text.replace(/^(```|~~~)[\s\S]*?^\1/gm, (block) => '\n'.repeat(block.split('\n').length - 1))
  for (const match of prose.matchAll(/\]\s*\n\s*\((?=[^)\s]*(?:\/|\.md|#|https?:))[^)]*\)|\]\([^)\s]*\n[^)]*\)/g)) {
    problems.push([prose.slice(0, match.index).split('\n').length, 'a link is broken across two lines and renders as text'])
  }
  return problems
}

/** Repository paths in code marks that nothing tracked matches. */
export function missingPaths(file, text, { files, folders }, allowed = ABSENT_ON_PURPOSE[file] ?? {}) {
  if (isArchive(file) || isPlan(file)) return []
  const problems = []
  const used = new Set()
  const folder = file.split('/').slice(0, -1).join('/')
  for (const { line, number } of numbered(text)) {
    for (const [, quoted] of line.matchAll(/`([^`\s]+)`/g)) {
      const path = quoted.replace(/[.,;:]+$/, '').replace(/#.*$/, '').replace(/:\d+(?:-\d+)?$/, '')
      if (!TOP.test(path) && !path.startsWith('../')) continue
      if (/[*<>{}$|…]|\.\.\./.test(path)) continue
      const places = [join('', path), join(folder, path)]
      if (places.some((place) => files.has(place) || folders.has(place))) continue
      if (path in allowed) used.add(path)
      else problems.push([number, `no tracked file or folder ${path}`])
    }
  }
  for (const path of Object.keys(allowed)) {
    if (!used.has(path)) problems.push([1, `ABSENT_ON_PURPOSE no longer needs ${path}`])
  }
  return problems
}

/** The newest version of each npm package, from the release table in packages/README.md. */
export function publishedVersions(readme) {
  const versions = {}
  for (const [, name, version] of readme.matchAll(/^\| `(@sstim\/\w+)` \| (\d+\.\d+\.\d+) \|/gm)) versions[name] = version
  return versions
}

/** Versions a reader would install by copying, or that a sentence calls published. */
export function staleInstalls(file, text, published) {
  if (isArchive(file) || isPlan(file)) return []
  const problems = []
  for (const { line, number } of numbered(text)) {
    for (const match of line.matchAll(/(@sstim\/\w+)@(\d+\.\d+\.\d+)/g)) {
      const [, name, version] = match
      const before = line.slice(0, match.index)
      const copied = /(?:npx(?: --?[a-z]+)* |npm (?:install|i)(?: --?[a-z-]+)* |--yes",\s*")$/.test(before)
      const claimed = /\*\*Published:\*\*|is published/.test(line)
      if ((copied || claimed) && version !== published[name]) {
        problems.push([number, `tells a reader to use ${name} ${version}; packages/README.md says ${published[name] ?? 'nothing'}`])
      }
    }
  }
  return problems
}

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']

/** Sentences that count tools. A reworded one fails, so none drops out unseen. */
export const TOOL_COUNTS = [
  ['README.md', /The local \*\*stdio\*\* MCP adapter has (\w+) tools/, 'stdio'],
  ['plugins/README.md', /The (\w+) stdio tools are/, 'stdio'],
  ['plugins/README.md', /ChatGPT \(OpenAI "With MCP" plugin\) \| Hosted endpoint, (\w+) public tools/, 'hosted'],
  ['plugins/README.md', /Claude and Claude Code \| Hosted endpoint, (\w+) public tools/, 'hosted'],
  ['plugins/README.md', /@sstim\/mcp@latest`, (\w+) tools/, 'stdio'],
  ['plugins/claude/sstim-reference/README.md', /endpoint exposes (\w+) tools/, 'hosted'],
  ['docs/ecosystem/MCP_DISTRIBUTION.md', /Stdio server, (\w+) tools/, 'stdio'],
  ['docs/ecosystem/MCP_DISTRIBUTION.md', /^\*\*(\w+) tools:\*\*/m, 'stdio'],
  ['docs/ecosystem/MCP_TOOL_IDEAS.md', /(\w+) tools in the stdio package/, 'stdio'],
  ['docs/ecosystem/AGENT_PLUGINS_AND_CONTRIBUTIONS.md', /read-only remote MCP with (\w+) tools/, 'hosted'],
  ['docs/ecosystem/AGENT_PLUGINS_AND_CONTRIBUTIONS.md', /Both offer (\w+) tools/, 'stdio'],
  ['docs/ecosystem/AGENT_PLUGINS_AND_CONTRIBUTIONS.md', /stdio server with all (\w+) tools/, 'stdio'],
  ['docs/ecosystem/AGENT_PLUGINS_AND_CONTRIBUTIONS.md', /hosted endpoint and its (\w+) read-only tools/, 'hosted'],
]

export function wrongToolCount(text, phrase, actual) {
  const word = text?.match(phrase)?.[1]
  if (!word) return `the sentence that counts tools is gone or reworded: ${phrase}`
  const said = /^\d+$/.test(word) ? Number(word) : WORDS.indexOf(word.toLowerCase())
  return said === actual ? null : `says ${word} tools; the server lists ${actual}`
}

/** The tools the hosted endpoint's source registers. Its packages are not installed here, so it is read, not run. */
export const registeredTools = (source) =>
  new Set([...source.matchAll(/register\(server, '(sstim_[a-z_]+)'/g)].map(([, name]) => name))
