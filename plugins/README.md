# SSTIM agent plugins

Four folders package the SSTIM reference for different AI hosts. Two start the
published [`@sstim/mcp`](../packages/sstim-mcp/) server locally over stdio. Two
connect to the hosted, read-only endpoint `https://sstim-mcp.netlify.app/mcp`,
whose source is [`services/sstim-mcp-remote/`](../services/sstim-mcp-remote/).
None of them can change canonical RDF.

| Folder | Host | MCP server | Distributed through | Verified state and candidate |
|---|---|---|---|---|
| [`chatgpt-remote/`](chatgpt-remote/) | ChatGPT (OpenAI "With MCP" plugin) | Hosted endpoint, five public tools | ChatGPT's plugin directory, as SSTIM Reference | 0.3.0 (adds directory search) submitted for review on 17 December 2026; 0.2.3 public ([listing](https://chatgpt.com/plugins/plugin_asdk_app_6afcd533a15c8191a4992d9bed069be6), checked 12 December 2026), after the 0.2.1 and 0.2.2 drafts failed the skill check. [Submission record](../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md) |
| [`claude/sstim-reference/`](claude/sstim-reference/) | Claude and Claude Code | Hosted endpoint, five public tools | The Claude directory, and this repository's Claude Code marketplace as `sstim-reference@sstim` | 0.3.1 (adds directory search) published in the Claude directory on 17 December 2026, bringing its listing text with it; the policy check had refused 0.3.0 for the skill's code block; 0.2.2 published in the Claude directory (Claude Code, Cowork and the Claude apps) on 12 December 2026, after the automatic policy check refused 0.2.1. [Publication record](../docs/ecosystem/ANTHROPIC_PLUGIN_SUBMISSION.md) |
| [`claude-code/sstim/`](claude-code/sstim/) | Claude Code | `npx --yes @sstim/mcp@latest`, ten tools | This repository's marketplace as `sstim-sensory-reference@sstim` | 0.2.0 adds validation and release-comparison guidance |
| [`sstim/`](sstim/) | Agent Plugins 1.0 hosts: VS Code, Copilot CLI, the Copilot app | `npx --yes @sstim/mcp@0.4.2`, ten tools | Awesome Copilot, or in VS Code **Chat: Install Plugin from Source** with this folder's path in a copy of the repository | Source version 0.2.1 pins the runtime. [Awesome Copilot](https://awesome-copilot.github.com/plugin/sstim-sensory-reference/) lists 0.2.1, pinned to `8d6bb89`, since its [update](https://github.com/github/awesome-copilot/pull/7118) merged on 2026-12-14; it had [approved 0.2.0](https://github.com/github/awesome-copilot/issues/6908) and [listed it](https://github.com/github/awesome-copilot/pull/7005) on 2026-12-10. |

The ten stdio tools are the hosted endpoint's four term and feedback tools,
two tools for validation and release comparison, and four proposal tools.
The hosted endpoint's fifth tool, directory search (ADR 0076), is not in the
npm package yet.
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

- **`chatgpt-remote/`.** Its four ZIP payloads are the 0.3.0 archive under review.
  The submission record tracks the public version, draft status and archive
  fingerprints.
- **`claude/sstim-reference/`.** Anthropic reads this folder directly from
  `w3c-cg/sstim`, about every six hours, so a change here becomes a candidate
  for the published listing. Verify the version attached to the scan and
  publish request when updating it.

## Versions and shared text

Plugin versions are independent of the npm package and of SSTIM releases.
The portable plugin pins its published npm runtime. To update it, change
`sstim/mcp.json`, bump `sstim/plugin.json`, and install the candidate in a clean
Copilot profile. Run the pinned command, check its reported version and resolve
`sstim-v:mechanismAmplitudeModulation` at SSTIM 0.21.0. Record the tested commit
and package version in [the review thread](https://github.com/w3c-cg/sstim/issues/23).
The local Claude Code plugin follows `@sstim/mcp@latest`. The two remote
plugins use the deployed endpoint.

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
