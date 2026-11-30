# SSTIM Agent Plugins and GitHub-backed MCP proposals

Status (2026-11-30): @sstim/mcp@0.3.3 is on npm and in the official MCP Registry. A public read-only remote MCP is deployed at https://sstim-mcp.netlify.app/mcp. The OpenAI plugin is published: version 0.1.0 appears in ChatGPT's plugin directory. The Claude remote plugin passed Anthropic's scan and is waiting for an Anthropic reviewer, so it is not yet published. Details are in the [OpenAI](OPENAI_PLUGIN_SUBMISSION.md) and [Anthropic](ANTHROPIC_PLUGIN_SUBMISSION.md) submission records.

## Scope and value

Explore the senses. Understand stimuli. Advance knowledge.

The SSTIM reference can help agents explore stimulus properties, sensory
processes, perceptual phenomena, sound and music-based practices,
experimental methods, multimodal technology, and connected scientific
evidence. It is not yet a comprehensive encyclopedia of perception, nor
does an ontology entry prove a therapeutic outcome.

## Packages

Four plugin folders. [plugins/README.md](../../plugins/README.md) gives each
one's host, MCP transport, distribution channel and current state.

- Portable Agent Plugins 1.0 directory: plugins/sstim/
  Includes a sensory-reference skill and stdio MCP for VS Code, Copilot CLI,
  the Copilot app and other Agent Plugins 1.0 hosts.
- Claude Code (original local stdio): plugins/claude-code/sstim/
  Includes the eight-tool local MCP package and proposal draft/read/submit tools.
- Claude public read-only: plugins/claude/sstim-reference/
  Includes native .claude-plugin manifest, HTTPS Streamable HTTP MCP config, icon,
  research skill and public directory submission materials. No GitHub writes.
  The root .claude-plugin/marketplace.json exposes both options.
- ChatGPT public read-only: plugins/chatgpt-remote/
  The package published in ChatGPT's plugin directory as SSTIM Reference: the
  hosted endpoint's four read-only tools plus a research skill. No GitHub
  writes. This is the ChatGPT route for web and mobile.

The two local folders run npx --yes @sstim/mcp@latest, which resolves 0.3.3
since 2026-11-30 (0.3.2 from 2026-11-29, 0.3.1 from 2026-11-27 and 0.3.0 from
2026-10-11, all with the same eight tools).
Submission stays disabled unless the operator opts in, as described below.
The two public folders use https://sstim-mcp.netlify.app/mcp, which has no
proposal tools.

## Local development

To exercise unreleased source changes, run
node packages/sstim-mcp/server.mjs as a local stdio MCP server.

Public GitHub proposal submission is disabled by default. The operator must
set SSTIM_ENABLE_PUBLIC_SUBMISSIONS=1 and SSTIM_GITHUB_TOKEN,
set securely in the host environment, with Issues write permission for
w3c-cg/sstim. An explicit approvedForPublicSubmission true argument is
required for each exact public proposal. Never place tokens in plugin
manifests, Git or prompts.

Supported proposals: correction, missing-knowledge, scientific-evidence,
interoperability, research-need and other. Each submission is a GitHub issue,
not canonical SSTIM RDF. Draft/list/get tools require no credentials.
No automatic evidence acceptance or human-review bypass exists.

## Installation paths

Claude Code with a compatible version may use:
  claude plugin marketplace add w3c-cg/sstim
  claude plugin install sstim-sensory-reference@sstim
  claude plugin install sstim-reference@sstim

The first plugin runs the local stdio server with all eight tools; the second
uses the hosted endpoint and its four read-only tools.

If marketplace support differs, use the standalone documented MCP
installation in packages/sstim-mcp/README.md instead.

VS Code users can install the portable folder plugins/sstim/ with
Chat: Install Plugin from Source, giving the folder's path in a copy of this
repository; Copilot CLI and the Copilot app accept the same Agent Plugins 1.0
package. For MCP access without the skill, copy
packages/sstim-mcp/examples/vscode.mcp.json into the project's
.vscode/mcp.json. A VSIX is not required. Client-specific behavior still needs
testing.

ChatGPT users can add SSTIM Reference from ChatGPT's plugin directory: the
hosted endpoint's four read-only tools plus the skill (plugins/chatgpt-remote/).
There is no local ChatGPT plugin: ChatGPT's desktop app accepts plugins with a
local MCP server only from approved partners. (plugins/chatgpt/, identical to
plugins/sstim/ but for its name, was removed on 29 November 2026.) A public
ChatGPT plugin with proposal tools
would still need user-specific authorization, moderation, rate limits and
proof of secure write behavior; the hosted endpoint deliberately has no write
tool.

## Release gates

1. Verify source mock-backed tests, protocol dispatcher, security cases,
   static build, RDF CI and deployment tests on main.
2. Done except a first release through trusted publishing. @sstim/mcp@0.3.3
   (2026-11-30) is on npm and is the official registry's latest version, and a
   real install lists eight tools. Like 0.3.0 to 0.3.2 it went out with the
   maintainer's token; the npm trusted publisher was added the same day, so the
   next release is the first through the workflow (MCP_DISTRIBUTION.md).
3. Partly done. The ChatGPT plugin is published and the Claude plugin is
   waiting for Anthropic's review. Tests of the local folders in real Claude
   Code and VS Code/Copilot clients are still to be recorded.
4. The read-only remote MCP (four tools, no accounts) is deployed. A remote
   service with proposal tools still waits on specified user identities,
   consent, moderation, rate limits and GitHub issue permissions.
5. Keep the separate deferred RDF and annotation invitation plan deferred:
   no protected RDF or frozen releases change here.

## 2026-11 Anthropic publication update

The public Claude plugin uses the existing production Netlify endpoint and does not require a new service or authentication. See [Anthropic submission checklist](ANTHROPIC_PLUGIN_SUBMISSION.md). The original local MCP has additional submission tools disabled by default; it remains separate. The official Anthropic Plugin Directory is not the same as this repository's self-hosted marketplace and requires a developer submission and review.
