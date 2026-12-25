# SSTIM MCP: practical AI-assistant cookbook

The released [SSTIM MCP server](../../packages/sstim-mcp/README.md) gives
compatible coding assistants access to the
[Concept Reference API](../technical/CONCEPT_REFERENCE_API.md), checks Turtle
against a published profile and compares a term between two releases. It is
read-only unless its operator turns on issue submission. The server
is published as [`@sstim/mcp@0.4.2`](https://www.npmjs.com/package/@sstim/mcp)
and registered under `io.github.w3c-cg/sstim`.

**User-facing tutorial:** [SSTIM Manual: MCP](https://w3c-cg.github.io/sstim/manual/mcp/).

## Two questions to try in chat

With SSTIM Reference enabled, ask either question and follow the term links
in the reply. [ChatGPT and Claude setup](https://w3c-cg.github.io/sstim/manual/mcp/#first-steps)

> Where do the two tones go in binaural and monaural beats? Give me the two
> SSTIM term links and the release you used.

> How many narrower links does the Alpha entry list in SSTIM 0.22.0? Give me
> the names so I can check the count.

## Install in a coding assistant

**VS Code Copilot Agent**, `.vscode/mcp.json`:

```json
{
  "servers": {
    "sstim": {
      "type": "stdio",
      "command": "npx",
      "args": ["--yes", "@sstim/mcp@0.4.2"]
    }
  }
}
```

**Codex extension or CLI**, `~/.codex/config.toml`:

```toml
[mcp_servers.sstim]
command = "npx"
args = ["--yes", "@sstim/mcp@0.4.2"]
```

**Claude Code** CLI or extension:

```bash
claude mcp add --transport stdio --scope user sstim -- npx --yes @sstim/mcp@0.4.2
```

Use the [client-specific setup](../../packages/sstim-mcp/README.md) for
Gemini CLI, Cursor and Neovim. Node.js 20+ and network access to SSTIM's
public release reference API are required. The package has no SSTIM-checkout
prerequisite.

**No install, for clients that accept a remote MCP server:** use the hosted,
read-only endpoint `https://sstim-mcp.netlify.app/mcp` (Streamable HTTP). It
serves the four knowledge tools and a search of SSTIM's
[directory of the field](https://w3c-cg.github.io/sstim/ecosystem/directory/).
Validation, release comparison and proposals need the local server. In VS Code:

```json
{
  "servers": {
    "sstim": {
      "type": "http",
      "url": "https://sstim-mcp.netlify.app/mcp"
    }
  }
}
```

In Claude Code, `claude mcp add --transport http sstim https://sstim-mcp.netlify.app/mcp`.
In ChatGPT, add **SSTIM Reference** from the plugin directory. In Claude, add it
from the Claude directory, or add the URL as a custom connector. See
[the plugins](../../plugins/README.md).

## Eight useful agent tasks

In each example, the assistant does the reasoning, project inspection and
drafting. The MCP server provides the **published versioned facts**. The
following prompts are examples for an AI assistant that has these tools
enabled, not HTTP query syntax.

### 1. Map an application's JSON or database fields

> Inspect my stimulus/session JSON schema. Call `sstim_search_concepts`
> and `sstim_get_concept` to find exact released SSTIM classes or properties
> for the signal, carrier, modulation, channel, exposure and session fields.
> Return a table of existing field → SSTIM IRI → source release/module →
> rationale → open questions. Do not mint new `sstim:` IRIs.

**Use for:** planning a semantic interop layer or research dataset export.
The mapping is a **proposal** that still needs manual review and SHACL checks.

### 2. Audit scientific terminology

> Search SSTIM for isochronous tones, binaural stimulation and frequency
> bands. Return only terms that actually exist. Cite each IRI and the
> definition's release. Distinguish stimulation parameters from assumptions
> about neural entrainment and identify ambiguities for review.

**Use for:** research writing or cleaning up terminology in software.

### 3. Compare versions before a migration

> Use `sstim_compare_releases` on this canonical term IRI, from SSTIM 0.20.0 to
> 0.21.0. Report each changed field before and after, including labels,
> definitions, relationships and deprecation. Describe only differences
> supported by the result. Flag a missing term explicitly.

**Use for:** reproducibility and migration notes. A fixed ontology version is
not the same as the npm package version. The hosted endpoint has no comparison
tool: there, ask for both records with `sstim_get_concept` and compare them.

### 4. Align with other controlled vocabularies

> For the SSTIM term(s) relevant to sensory stimulation, retrieve external
> mappings. Preserve `exactMatch`, `closeMatch`, `broadMatch` and other
> relation types. Return target IRIs and provenance; do not assert that a
> mapping proves scientific, clinical or regulatory equivalence.

**Use for:** ontology integration with vocabularies and datasets.

### 5. Audit a source codebase

> Search this repository's stimulation parameters and names. Find potential
> SSTIM matches with `sstim_search_concepts` and verify each match with
> `sstim_get_concept`. Show source lines, canonical IRIs, mismatched units,
> module dependencies, and fields with no verified match. Ask before edits.

**Use for:** technical debt reduction and interoperable naming.

### 6. Write reference-grounded documentation

> Describe these stimulus types using SSTIM's published definitions and
> identifiers. Include source release and module. Separate defined facts
> from model-generated examples and hypotheses. Do not claim the vocabulary
> establishes an intervention's efficacy.

**Use for:** project docs, learning materials and manuscripts.

### 7. Propose a correction without publishing it

> Determine if SSTIM already defines my proposed concept. If a correction
> is justified, use `sstim_prepare_feedback` for the exact term and give me
> the reviewable Contribution Bridge link and a clear issue draft. Do not
> open, submit or automatically publish any issue.

**Use for:** improving the open vocabulary. The MCP server only **generates
the link**, with the public identifier and term label, not an issue or a write.

### 8. Make a reproducible, release-pinned agent plan

> For this sensory-stimulation dataset, only use SSTIM version 0.22.0.
> Search for relevant terms, cite full IRIs and source modules, and note what is
> absent. Check the exported Turtle with `sstim_validate` against the Full
> profile at that release, and tell me which constraints it did not evaluate.
> Then give me the Python command that checks all of them:
> `sstim validate dataset.ttl --profile full --version 0.22.0`.

**Use for:** integrating AI assistance with actual programmatic SHACL
validation and traceable data provenance.

## Tools and limits

| Tool | Local `@sstim/mcp` | Hosted endpoint | Actual capability |
|---|---|---|---|
| `sstim_list_releases` | Yes | Yes | Discover supported frozen SSTIM ontology releases |
| `sstim_search_concepts` | Yes | Yes | Search indexed released terms with query/kind/limit |
| `sstim_get_concept` | Yes | Yes | Fetch exact IRI/CURIE term record and source provenance |
| `sstim_prepare_feedback` | Yes | Yes | Produce a user-reviewable Contribution Bridge link |
| `sstim_validate` | Yes | No | Check Turtle against a profile: conformance, terms outside it, IRIs minted under SSTIM |
| `sstim_compare_releases` | Yes | No | Report what changed in one term between two frozen releases |
| `sstim_draft_contribution`, `sstim_list_contributions`, `sstim_get_contribution` | Yes | No | Draft a proposal as text; read the public contribution issues |
| `sstim_submit_contribution` | Yes | No | Open a public GitHub issue; refused unless the operator enables submission and approves the exact text |
| `sstim_search_directory` | No | Yes | Search the directory of companies, laboratories, people, standards and tools; a listing is not an endorsement |

`sstim_validate` runs [`@sstim/core` JavaScript](../../packages/sstim-js/README.md),
which cannot evaluate `sh:sparql` constraints, so its Full-profile result is
**PARTIAL**. For a complete Full-profile check use
[`sstim` Python](../../packages/sstim/README.md). The server does **not** perform
SPARQL queries, generate or publish final research protocols, write to SSTIM, run
an audio/visual stimulation engine, or prove outcomes. For a working
reference environment, use [SSTIM Workbench](https://w3c-cg.github.io/sstim/).

**Project author/steward:** [SSTIM W3C Community Group](https://www.w3.org/community/sstim/).
**Acknowledgement:** [BioSynCare](https://biosyncare.com).
