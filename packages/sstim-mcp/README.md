# SSTIM MCP: senses, stimuli, perception and research

[![w3c-cg/sstim MCP server](https://glama.ai/mcp/servers/w3c-cg/sstim/badges/score.svg)](https://glama.ai/mcp/servers/w3c-cg/sstim)

Start with a question such as “Does 40 Hz identify the stimulus rate, a
frequency band, or the thing measured in this study?” Use the
[SSTIM MCP guide](https://w3c-cg.github.io/sstim/manual/mcp/) to choose a client
setup and try term lookup, schema mapping or release comparison.
See the [distribution record](https://github.com/w3c-cg/sstim/blob/main/docs/ecosystem/MCP_DISTRIBUTION.md)
for the hosted Streamable HTTP endpoint, ChatGPT and Claude integrations, and
both official MCP Registry entries.

Try this in ChatGPT or Claude with **SSTIM Reference** enabled.
[Setup and more prompts](https://w3c-cg.github.io/sstim/manual/mcp/)

> Where do the two tones go in a binaural beat and in a monaural beat? Use
> SSTIM Reference, give me the two term links, and tell me which release you used.

For a question with a count you can check, ask for the names of the three
narrower links listed on Alpha’s record in SSTIM 0.21.0.

| Where you work | Connection | Typical task |
|---|---|---|
| ChatGPT | SSTIM Reference in the plugin directory | Look up terminology, retrieve sources and compare the records from two releases. |
| Claude | SSTIM Reference in the Claude directory, or the hosted endpoint as a custom connector | Use the same public term records and release metadata. |
| Claude Code, Codex, VS Code or Cursor | Local `@sstim/mcp` over stdio | Check draft Turtle, get a structured release comparison or prepare a reviewed proposal. |
| Node or browser application code | [`@sstim/core`](https://www.npmjs.com/package/@sstim/core) | Validate or build RDF from application code. |

**Status:** since version 0.3.0, an explicitly authorized, GitHub-backed
contribution workflow accompanies the read-only knowledge tools. The server
supports the **MCP `2026-07-28` stateless protocol** and legacy
initialization-based clients (`2025-11-25`, `2025-06-18`, `2024-11-05`).

The adapter retrieves frozen SSTIM release data from the
[Concept Reference API](../../docs/technical/CONCEPT_REFERENCE_API.md). It runs
locally over stdio and is not an ontology write interface. A separately hosted,
read-only endpoint is described under
[Protocol versions and constraints](#protocol-versions-and-constraints).
The four knowledge tools, validation and release comparison need no credentials.
Four proposal tools can draft suggestions, browse GitHub review issues,
and, **only when an authorized operator has configured an Issues-write token and
approved the exact public content**, submit a GitHub issue for review.
No tool changes canonical RDF or accepts scientific assertions as established.

## Distribution and authorship

**Primary author and responsible project:** the
[SSTIM W3C Community Group](https://www.w3.org/community/sstim/).
The canonical source is [w3c-cg/sstim](https://github.com/w3c-cg/sstim).

**Acknowledgement:** [BioSynCare](https://biosyncare.com), which supports the
development of SSTIM and SSTIM Workbench and contributes to SSTIM's wider
ecosystem. BioSynCare is not the authority behind the open SSTIM vocabulary.

Community Group work is not a W3C Recommendation or a W3C-endorsed product.

## Install from npm

**`@sstim/mcp@0.4.2` is published on npm.** It is listed as
`io.github.w3c-cg/sstim` in the official
[MCP Registry](https://registry.modelcontextprotocol.io/), registered by
[the canonical W3C Community Group repository via OIDC](https://github.com/w3c-cg/sstim/actions/workflows/publish-mcp-registry.yml).

With Node.js 20+ and a compatible stdio MCP client, set **command** `npx`
and **arguments** `["--yes", "@sstim/mcp@0.4.2"]`. The server needs no
checkout or API token. For a smoke test, run it outside
`packages/sstim-mcp/`: npm may resolve the local package there instead of
the published executable.

```bash
cd /tmp
npx --yes @sstim/mcp@0.4.2
```

The command waits for protocol messages; silence is expected until the
MCP client sends them. Pin the exact npm version for reproducibility.
Run `node packages/sstim-mcp/server.mjs` from a checkout only for development.

[Distribution and directory-listing status](../../docs/ecosystem/MCP_DISTRIBUTION.md).
Each npm tarball is immutable; later repository documentation edits reach
npm's package README only with a future release.

## Prerequisites

- Node.js 20+ on the machine where the AI client runs.
- SSTIM checkout **only if developing the server**. It is not needed for the published npm package.
- Network access to the read-only reference API (default below).
- An AI client with support for local stdio MCP servers.

For each **local-checkout** example below, **replace**
`/absolute/path/to/sstim/packages/sstim-mcp/server.mjs` with the actual **absolute
path** to this file. On Windows, use a path like
`C:/Users/you/sstim/packages/sstim-mcp/server.mjs` and ensure `node` is in
the launching application's `PATH`.

The server is launched by the AI client. Running it manually will appear idle
because it waits for JSON-RPC messages on stdin. It must not emit human-readable
logs to stdout.

## What can an AI assistant do with SSTIM MCP?

For a hands-on tutorial with concrete AI prompts, prerequisites,
tool usage and limits, see the
[**SSTIM MCP manual chapter**](https://w3c-cg.github.io/sstim/manual/mcp/)
and the [MCP examples cookbook](../../docs/manual/MCP_COOKBOOK.md).

Here are examples for users of Codex, Claude Code, GitHub Copilot, Cursor,
Gemini and compatible Neovim plugins. Each task combines an AI assistant's
ordinary reasoning and project access with *read-only released SSTIM data*:

| Task | What to ask for | What SSTIM MCP contributes |
|---|---|---|
| Code/data schema alignment | "Inspect my session JSON and map frequency, technique, channels and session fields to SSTIM" | Canonical term IRIs and module/release provenance; **not** an automatically validated mapping |
| Research terminology review | "Compare meanings of binaural and isochronous techniques without conflating stimulation with EEG bands" | Definitions and related concept links |
| Version migration | "Retrieve this exact IRI in 0.20.0 and 0.21.0; report asserted differences" | `sstim_compare_releases`: what changed, field by field |
| Check what it wrote | "Write this stimulus as SSTIM Turtle and check it against the Core profile" | `sstim_validate`: conformance, terms outside the profile, minted IRIs |
| Cross-ontology interoperability | "List external alignments for this term, including the precise SKOS relation" | Mapped external IRIs and relation strengths |
| Codebase audit | "Find fields in my code matching published SSTIM properties; flag unknown ones" | Stable identifiers; human review of inferred matches |
| Write scientific documentation | "Explain these terms with source references; distinguish evidence from labels" | Released definitions, source module and hashes |
| Correct the standard | "Find this term or gap and prepare a link for me to submit a correction" | A user-reviewed Contribution Bridge link, **not a submission** |
| Repeatable research | "Use only release 0.21.0 for all SSTIM terms cited in this protocol" | Release-qualified records for reproducibility |

Since 0.4.0, `sstim_validate` checks Turtle against a published profile
through [@sstim/core](https://www.npmjs.com/package/@sstim/core), an optional
dependency npm installs by default. Its Full-profile results are partial,
because SHACL-SPARQL constraints are not evaluated in JavaScript; the
[Python sstim](https://pypi.org/project/sstim/) client evaluates them. The
tools do **not** execute a stimulation protocol, diagnose anything, or modify
the ontology. Use the Workbench to explore or author reference patches.

## Contribution workflow (since 0.3.0)

The new `sstim_draft_contribution` tool builds a structured, unreviewed issue
proposal, with an explicit epistemic status. `sstim_list_contributions` and
`sstim_get_contribution` retrieve public issue records and their actual state.
`sstim_submit_contribution` creates a **public GitHub Issue**, but only if
`SSTIM_ENABLE_PUBLIC_SUBMISSIONS=1` is explicitly set by the operator and
`SSTIM_GITHUB_TOKEN` is configured with appropriate GitHub Issues write access
and `approvedForPublicSubmission: true` is supplied after the operator reviews
the exact proposal. A local cooldown and fingerprint scan reduce accidental
duplicates. This is not an unattended permission to submit private material.

Never put the token in a plugin manifest or conversation. Use the host's
credential or environment management; no GitHub credential is bundled.
Contributions are not automatically accepted; a closed GitHub issue is not
necessarily an accepted scientific assertion.

Supported proposal kinds: correction, missing knowledge, scientific evidence,
interoperability, research need and other. Relevant subjects may include
sensory transduction, perception, sound or music-based practices, neuroscience,
creative work and technological applications. SSTIM is not a comprehensive
encyclopedia of these areas; gaps are valid reports. Sources are
contributor-supplied and must be independently assessed.

## Tools

| Tool | Result |
|---|---|
| `sstim_list_releases` | Supported frozen releases and latest available version |
| `sstim_search_concepts` | Search terms by IRI/CURIE, labels, alternatives or definition |
| `sstim_get_concept` | Retrieve exact term, definitions, declared relationships, source provenance |
| `sstim_prepare_feedback` | User-facing Contribution Bridge link; nothing is submitted |
| `sstim_validate` | Check Turtle against a profile: conformance, terms outside it, IRIs minted under SSTIM (since 0.4.0) |
| `sstim_compare_releases` | One term in an earlier and a later frozen release: added, removed, unchanged, or changed with each field before and after (since 0.4.0) |
| `sstim_draft_contribution` | Structured, unreviewed proposal text; nothing is submitted |
| `sstim_list_contributions` | Recent public contribution issues and their GitHub state |
| `sstim_get_contribution` | One public contribution issue, its unverified text and state |
| `sstim_submit_contribution` | Public GitHub issue for review; refused unless the operator enabled submissions |

Every tool except `sstim_submit_contribution` is **read-only**, and that one is
disabled unless the operator opts in as described above. The feedback tool
generates only a link with the selected public concept ID and label, without
copying conversation text. The user reviews any issue and decides whether to
publish it. No tool writes to the SSTIM ontology. `sstim_validate` parses what
it is given as Turtle before validating, so no input can make it read a local
file.

`npx @sstim/mcp --about` prints who is behind SSTIM and how to cite it, and
`--version` the server's version; neither starts the server.

## Configure your software

Choose **one** configuration appropriate to the AI client in use. They are
not interchangeable. Sample files are in [`examples/`](examples/).

### 1. VS Code: GitHub Copilot Chat (Agent mode)

Create or update `.vscode/mcp.json` in **your project** using the
[`examples/vscode.mcp.json`](examples/vscode.mcp.json) contents:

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

In VS Code run **MCP: List Servers** (or use MCP commands in the Command
Palette), start `sstim`, then open **GitHub Copilot Chat → Agent mode** and
enable the SSTIM tools in the tool picker.

This is VS Code's `servers` format, **not** the `mcpServers` format used by
Cursor and Gemini. VS Code can also use a portable project-root `.mcp.json`,
which has different keys; see its
[official MCP setup](https://code.visualstudio.com/docs/agent-customization/mcp-servers).

### 2. VS Code: OpenAI Codex extension / Codex CLI

Codex's IDE extension and CLI share `~/.codex/config.toml` (or supported
project-scoped `.codex/config.toml`). Append the contents of
[`examples/codex.config.toml`](examples/codex.config.toml):

```toml
[mcp_servers.sstim]
command = "npx"
args = ["--yes", "@sstim/mcp@0.4.2"]
```

Or configure the server via the Codex IDE extension:
**Settings → MCP servers → Add server → STDIO**. Restart the extension if
prompted. In the CLI, `codex mcp list` can show the configured servers.
This configuration is separate from `.vscode/mcp.json` for Copilot Chat.

Reference: [Codex MCP configuration](https://developers.openai.com/codex/mcp).

### 3. VS Code: Claude Code extension / Claude Code CLI

Run in a terminal (using the same Claude Code installation as your extension):

```bash
claude mcp add --transport stdio --scope user sstim -- npx --yes @sstim/mcp@0.4.2
claude mcp get sstim
```

Then open Claude Code (CLI or VS Code extension) and check the **/mcp** menu
to confirm the server is connected and tools are visible. The `--` separator
is important: arguments after it belong to `npx`, not to Claude's CLI.
For a shared project installation instead of a personal user installation,
consult the project's `.mcp.json` and approval rules.

Reference: [Claude Code MCP setup](https://code.claude.com/docs/en/mcp).

### 4. Gemini CLI (including inside VS Code's terminal)

Add to your user `~/.gemini/settings.json` or project
`.gemini/settings.json`:

```json
{
  "mcpServers": {
    "sstim": {
      "command": "npx",
      "args": ["--yes", "@sstim/mcp@0.4.2"]
    }
  }
}
```

See [`examples/gemini.settings.json`](examples/gemini.settings.json).
Alternatively use:

```bash
gemini mcp add -s user sstim npx --yes @sstim/mcp@0.4.2
```

Open Gemini CLI and use **/mcp** to inspect connectivity and exposed tools.

**Gemini CLI is not the same product as the Gemini Code Assist VS Code
extension.** This configuration applies to the CLI; support for an extension
must be verified against that extension's own settings.
Reference: [Gemini CLI MCP](https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md).

### 5. Cursor

Create a project `.cursor/mcp.json`, or `~/.cursor/mcp.json` globally,
with the contents of [`examples/cursor.mcp.json`](examples/cursor.mcp.json):

```json
{
  "mcpServers": {
    "sstim": {
      "command": "npx",
      "args": ["--yes", "@sstim/mcp@0.4.2"]
    }
  }
}
```

Open **Cursor Settings → Tools & MCP** and verify the server is connected.
Ask Cursor Agent to use `sstim_search_concepts`.

Reference: [Cursor MCP documentation](https://prod.cursor.com/docs/mcp).

### 6. Neovim with CodeCompanion.nvim

Neovim does not supply an AI/MCP client merely by being installed. If you use
[CodeCompanion.nvim](https://codecompanion.olimorris.dev/configuration/mcp),
add this to its setup (or integrate the `mcp` table into existing config):

```lua
require("codecompanion").setup({
  mcp = {
    servers = {
      sstim = {
        cmd = { "npx", "--yes", "@sstim/mcp@0.4.2" },
      },
    },
    opts = {
      default_servers = { "sstim" },
    },
  },
})
```

See [`examples/neovim-codecompanion.lua`](examples/neovim-codecompanion.lua).
Open a CodeCompanion chat and access MCP tools using the `@mcp:` tool group
or the `/mcp` picker, depending on your CodeCompanion version. The plugin's
MCP client currently supports the older `2025-11-25` handshake, which this
server continues to accept.

For **classic Vim**, no built-in MCP client is assumed. You can use the Claude
Code, Codex, or Gemini CLI configuration above in a terminal inside or outside
Vim; do not paste Neovim Lua into a traditional `.vimrc`.

## Verify the installation

After configuring your chosen client, ask:

> Use the SSTIM MCP tools to list the current released version, search for
> “binaural”, and explain one matched concept using its canonical IRI and
> source provenance. Compare the results for v0.20.0 and v0.21.0 if applicable.

The search tools may be automatically chosen by the agent, but whether a tool
is called depends on client settings and model behavior. You can also inspect
the tool inventory in your host's MCP panel.

The package ships a small smoke test so you can check the installed executable
and reference client with example data. Run `npm test` from the package
directory to check both without network access.

For tests inside this repository:

```bash
npm test -- --run packages/sstim-mcp/mcp.test.mjs
npm run check
npm run build
```

The tests exercise mocked API data, legacy and modern MCP handshakes, stdio
framing, and editor-config example syntax. They do not certify interoperability
with every named editor release.

## Protocol versions and constraints

`2026-07-28` is the current MCP protocol revision. Unlike
`2025-11-25`, which negotiates a process-scoped session via
`initialize` / `notifications/initialized`, the new revision uses
**per-request** metadata. This server implements both paths:

- **Modern clients:** `server/discover` advertises `2026-07-28`, tools are
  usable without `initialize`, and every request carries
  `params._meta["io.modelcontextprotocol/protocolVersion"]` and
  `params._meta["io.modelcontextprotocol/clientCapabilities"]`.
  Results declare `resultType: "complete"` and server identity metadata,
  and `tools/list` carries the `ttlMs` and `cacheScope` cache hints the
  revision requires (added in 0.3.2; clients that validate rejected the
  tool list without them). Since 0.3.3 the legacy path carries them too,
  because proxies such as mcp-proxy relay a 2025 reply to 2026 clients;
  the 2025 schema allows the extra fields.
- **Older clients:** continue using the legacy `initialize` handshake and
  legacy response structure. Supporting this version remains important for
  real installed clients, including some Neovim plugins.

The modern revision does **not** mean the server must be remote: stdio remains
a defined transport, and this package uses it. For clients that need a remote
server, a separately deployed, read-only Streamable HTTP endpoint at
`https://sstim-mcp.netlify.app/mcp` offers the four knowledge tools and a search
of SSTIM's [directory of the field](https://w3c-cg.github.io/sstim/ecosystem/directory/).
Validation, release comparison and proposals stay in this package. Its source is
[`services/sstim-mcp-remote`](../../services/sstim-mcp-remote/). The SSTIM
Reference plugins for ChatGPT and Claude use it; see
[`plugins/`](../../plugins/README.md).

Protocol references:
[MCP 2026-07-28 versioning](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning),
[stdio transport](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio),
[discovery](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/discover.mdx).

The latest frozen release comes from API discovery, not from a hard-coded
runtime constant, so `sstim_list_releases` always names the current one. When
this version was published it was **v0.21.0**, with development continuing
separately as **v0.22.0-dev**. For repeatable research use an explicit frozen
release in tool arguments.

**Operational limits:** read-only ontology catalog; up to 20 search results;
no hosted `?q=` search; no live ontology inference,
adjudication of scientific disputes, or guaranteed clinical meaning.
The default reference URL is
`https://w3c-cg.github.io/sstim/api/v1/`.
An operator can override it with `SSTIM_MCP_API_BASE`, using HTTPS or
loopback HTTP for testing. A per-process cache keeps repeated requests local
until restart. Outputs retain term IRIs, release identity and source links.

