# SSTIM manual and practical tutorials

The **[public SSTIM Manual](https://w3c-cg.github.io/sstim/manual/)** is a
browser-accessible, example-first guide to using the released vocabulary,
Workbench, validation packages and MCP tools.

Start with the [browser term lookup](https://w3c-cg.github.io/sstim/manual/python/#term-lookup)
to read a definition and count its connections, or try the
[sound and light example](https://w3c-cg.github.io/sstim/manual/first-example/)
to see which details researchers record. Each chapter opens with short tasks
and links to its deeper workflows.

| Guide | What you can do | Public page |
|---|---|---|
| Choose a tool | Find browser, package, API and AI workflows by task | [Tools](https://w3c-cg.github.io/sstim/manual/tools/) |
| Workbench | Navigate definitions, ask SPARQL questions, inspect preset provenance, author patches | [Workbench](https://w3c-cg.github.io/sstim/manual/workbench/) |
| Ontology | Choose profiles, fetch frozen RDF modules, reuse IRIs, look up concepts | [Ontology](https://w3c-cg.github.io/sstim/manual/ontology/) |
| Python | Find terms, follow and count their links, then validate data or record real experiments | [Python](https://w3c-cg.github.io/sstim/manual/python/) |
| JavaScript | Print a glossary or count links, then validate data or record a session from an app | [JavaScript](https://w3c-cg.github.io/sstim/manual/javascript/) |
| MCP | Ask a chat assistant about a term or start a bilingual glossary, then compare versions or check a draft | [MCP](https://w3c-cg.github.io/sstim/manual/mcp/) |
| Repository | Run the Workbench locally, test examples, find IRIs and contribute safely | [Repository](https://w3c-cg.github.io/sstim/manual/repository/) |
| Registries and citation | Browse BioPortal, BARTOC, FAIRsharing, LOV and Wikidata, and cite via Zenodo | [Registries and citation](https://w3c-cg.github.io/sstim/manual/registries/) |

For the **MCP use cases as text**, with copyable agent prompts, see
[MCP_COOKBOOK.md](MCP_COOKBOOK.md).

## Choose the correct tool

- **Use the website** if you want to explore the ontology or reference presets,
  run SPARQL inside your browser, or create/preview a patch.
- **Use the ontology** to publish interoperable RDF/Turtle and JSON-LD data
  using stable definitions; mint your own record IRIs outside the SSTIM namespace.
- **Use the Python package `sstim`** to validate RDF, including Full-profile
  SHACL-SPARQL constraints, and generate session records.
- **Use the JavaScript package `@sstim/core`** for Node/browser validation
  and session building. Full-profile validation is reported as **PARTIAL**:
  SHACL-SPARQL constraints require Python/pySHACL for complete validation.
- **Use `@sstim/mcp`** when an AI assistant needs canonical released term
  lookup, release comparison, RDF validation and a human-reviewed proposal
  path. The SSTIM Reference plugins for ChatGPT and Claude use the
  hosted endpoint `https://sstim-mcp.netlify.app/mcp` for release listing, term
  search, exact records, a feedback link and a search of the directory of the
  field. See the
  [AI setup guide](https://w3c-cg.github.io/sstim/manual/mcp/) for client options.
- **Use the GitHub repository** for inspecting and contributing to reference
  code, validation fixtures, ontology modules and the Workbench. The source and
  both remotes have specific maintenance invariants.

These are **different interfaces to the same open standard**, not
interchangeable services. SSTIM Workbench is non-normative. The independent
BioSynCare application adopts/contributes to the wider SSTIM ecosystem, but
is not the owner or authority of the vocabulary.

## Minimal start

Use one of these paths:

```bash
# Python: validate a published Core example using a pinned ontology release
python3 -m pip install sstim
curl -fsSL https://raw.githubusercontent.com/w3c-cg/sstim/v0.22.0/examples/01-stimulus-core.ttl -o stimulus.ttl
sstim validate stimulus.ttl --profile core --version 0.22.0

# Node: perform the same Core validation
npm install @sstim/core
npx sstim validate stimulus.ttl --profile core --version 0.22.0

# MCP: the executable is a stdio server for an AI client, not a text CLI
npx --yes @sstim/mcp@0.4.2
```

If the Python command stops with `CERTIFICATE_VERIFY_FAILED` on macOS, Python
from python.org has no certificates set up yet. Run `Install Certificates.command`
once, from the Python folder in Applications, or name a certificate bundle for
the command: `SSL_CERT_FILE=/etc/ssl/cert.pem sstim validate ...`.

For the MCP server command, configure the stdio client as shown in the
[manual](https://w3c-cg.github.io/sstim/manual/mcp/) instead of running it
interactively and expecting human-readable output.

With `sstim` 0.5.0 or later, `sstim example --version 0.22.0 > stimulus.ttl`
generates a validated Core starter directly. Add `--profile core-plus` for an
example with a stated sound pressure level.

## How the web pages stay current

The website's example inventory starts in
[`src/ui/manual/chapters.js`](../../src/ui/manual/chapters.js) and is served
through static, prerendered SvelteKit routes at `/manual/` and
`/manual/{chapter}/`. Every example has a practical goal, actionable steps,
and where appropriate a code sample or an AI prompt.

The commands use the current release, read from
[`releaseMetadata.js`](../../src/ui/entrance/releaseMetadata.js). Only the
Gamma 40 Hz comparison names two fixed releases, because the definition changed
between them. In this document and the cookbook, the release script writes the
number ([`release-mentions.mjs`](../../scripts/release-mentions.mjs)).

The companion [`scripts/manual-content.test.mjs`](../../scripts/manual-content.test.mjs)
checks the chapter inventory, valid IDs, example coverage, code/prompt content
and required references. Existing checks and site builds validate the actual
static pages. Users should consult the published package READMEs and frozen
release manifests for the authoritative API contracts, not treat prose samples
as a substitute for validation.

## References

- [Adopting SSTIM](../ADOPTING_SSTIM.md) and [four checked Turtle starters](../../examples/)
- [Python package](../../packages/sstim/README.md) on [PyPI](https://pypi.org/project/sstim/)
- [JavaScript package](../../packages/sstim-js/README.md) on [npm](https://www.npmjs.com/package/@sstim/core)
- [MCP package](../../packages/sstim-mcp/README.md) on [npm](https://www.npmjs.com/package/@sstim/mcp)
- [Hosted MCP endpoint](../../services/sstim-mcp-remote/README.md) and [agent plugins](../../plugins/README.md)
- [Package release history and procedure](../../packages/README.md)
- [Concept Reference API](../technical/CONCEPT_REFERENCE_API.md)
- [Repository contribution instructions](../../CONTRIBUTING.md)
- [SSTIM W3C Community Group](https://www.w3.org/community/sstim/)

**Stewardship:** SSTIM W3C Community Group. **Acknowledgement:**
[BioSynCare](https://biosyncare.com). This is not a W3C Recommendation or
W3C-endorsed product.
