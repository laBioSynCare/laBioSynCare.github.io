# SSTIM agent plugins

Four folders package the SSTIM reference for different AI hosts. Two start the
published [`@sstim/mcp`](../packages/sstim-mcp/) server locally over stdio. Two
connect to the hosted, read-only endpoint `https://sstim-mcp.netlify.app/mcp`,
whose source is [`services/sstim-mcp-remote/`](../services/sstim-mcp-remote/).
None of them can change canonical RDF.

| Folder | Host | MCP server | Distributed through | Verified state and candidate |
|---|---|---|---|---|
| [`chatgpt-remote/`](chatgpt-remote/) | ChatGPT (OpenAI "With MCP" plugin) | Hosted endpoint, four public tools | ChatGPT's plugin directory, as SSTIM Reference | Last confirmed publication 0.1.0, with 0.2.1 prepared in source. [Submission record](../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md) |
| [`claude/sstim-reference/`](claude/sstim-reference/) | Claude and Claude Code | Hosted endpoint, four public tools | Anthropic directory submission and this repository's Claude Code marketplace as `sstim-reference@sstim` | Last recorded Anthropic status was in review on 1 December. Installable from the SSTIM marketplace. [Submission record](../docs/ecosystem/ANTHROPIC_PLUGIN_SUBMISSION.md) |
| [`claude-code/sstim/`](claude-code/sstim/) | Claude Code | `npx --yes @sstim/mcp@latest`, ten tools | This repository's marketplace as `sstim-sensory-reference@sstim` | 0.2.0 adds validation and release-comparison guidance |
| [`sstim/`](sstim/) | Agent Plugins 1.0 hosts: VS Code, Copilot CLI, the Copilot app | `npx --yes @sstim/mcp@latest`, ten tools | In VS Code, **Chat: Install Plugin from Source** with this folder's path in a copy of the repository | 0.2.0 is available from source and uses the same skill as the local Claude Code plugin |

The ten stdio tools are the four public tools, two tools for validation and
release comparison, and four proposal tools.
The proposal tool that opens a GitHub issue refuses to run unless the operator
enables it; see
[`AGENT_PLUGINS_AND_CONTRIBUTIONS.md`](../docs/ecosystem/AGENT_PLUGINS_AND_CONTRIBUTIONS.md).
The hosted endpoint has no proposal tools at all.

There is no local ChatGPT plugin. ChatGPT's desktop app accepts plugins with a
local MCP server only from approved partners, so ChatGPT users add SSTIM
Reference from the plugin directory. A `chatgpt/` folder, identical to `sstim/`
but for its name, was removed on 29 November 2026. Any other MCP client runs the
local server without a plugin, from the copy-paste configurations in
[`packages/sstim-mcp/README.md`](../packages/sstim-mcp/README.md#configure-your-software).

## Install from this repository

The root [`.claude-plugin/marketplace.json`](../.claude-plugin/marketplace.json)
lists both Claude plugins:

```bash
claude plugin marketplace add w3c-cg/sstim
claude plugin install sstim-reference@sstim            # hosted endpoint
claude plugin install sstim-sensory-reference@sstim    # local stdio server
```

Without a plugin, any client that accepts a remote MCP server can use the URL
directly, for example
`claude mcp add --transport http sstim https://sstim-mcp.netlify.app/mcp`.

## Two folders must not drift from what was submitted

- **`chatgpt-remote/`.** Its four ZIP payloads form the 0.2.1 release candidate.
  The submission record identifies the exact 0.1.0 archive that OpenAI holds.
  Keep the live archive and the candidate identifiable in that record.
- **`claude/sstim-reference/`.** Anthropic reads this folder directly from
  `w3c-cg/sstim`, and its portal shows a scan date, not a commit. Leave the
  folder unchanged until the review ends, or the reviewer may see a version
  that did not pass the scan.

## Versions and shared text

Plugin versions are independent of the npm package and of SSTIM releases.
The stdio folders follow `@sstim/mcp@latest`, so a new npm release
reaches them without a plugin change. The two remote folders follow whatever
the hosted endpoint serves.

The skill `sstim-sensory-reference` has three texts: one shared byte for byte by
the two stdio folders, and one each for ChatGPT and Claude that describe the
hosted endpoint. When the shared text changes, change both stdio copies.

## Checks

[`sstim-claude-plugin.yml`](../.github/workflows/sstim-claude-plugin.yml) runs
`claude plugin validate --strict` on the Claude plugin whenever it or the
marketplace changes. [`sstim-mcp-remote.yml`](../.github/workflows/sstim-mcp-remote.yml)
tests the hosted adapter whenever the adapter or `chatgpt-remote/` changes.
Claude validation includes the local Claude Code manifest and checks that
the shared stdio skill matches the portable plugin's copy.
