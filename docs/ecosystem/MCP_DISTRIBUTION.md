# SSTIM MCP distribution and directory submissions

## Where it is available

SSTIM's MCP server reaches users through these channels. The packages
themselves, their release history and the release procedure are in
[`packages/README.md`](../../packages/README.md); the plugin folders are in
[`plugins/README.md`](../../plugins/README.md).

| Channel | What users get | Last recorded publication or review status | Details |
|---|---|---|---|
| npm, [`@sstim/mcp`](https://www.npmjs.com/package/@sstim/mcp) | Stdio server, ten tools | 0.4.2 is `latest` (4 December 2026) | [below](#npm-and-the-official-mcp-registry) |
| [Official MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.w3c-cg/sstim), `io.github.w3c-cg/sstim` | The npm package over stdio | 0.4.2 is the latest version (12 December 2026, 23:17 UTC) | [below](#npm-and-the-official-mcp-registry) |
| Official MCP Registry, `io.github.w3c-cg/sstim-reference` | The hosted endpoint, nothing to install | Entry added 29 November 2026; published by the registry workflow with `-f entry=hosted` | [`services/sstim-mcp-remote`](../../services/sstim-mcp-remote/README.md#mcp-registry-entry) |
| Hosted endpoint, `https://sstim-mcp.netlify.app/mcp` | Streamable HTTP, four knowledge tools and directory search (ADR 0076), nothing to install, no account | Live, reports 0.4.0 from 2026-12-17 | [`services/sstim-mcp-remote`](../../services/sstim-mcp-remote/README.md) |
| ChatGPT plugin directory, SSTIM Reference | The hosted endpoint plus a skill | 0.2.3 public ([listing](https://chatgpt.com/plugins/plugin_asdk_app_6afcd533a15c8191a4992d9bed069be6), checked 12 December 2026), after the 0.2.1 and 0.2.2 drafts failed the skill check. 0.3.0, which adds directory search, was submitted for review on 17 December. | [OpenAI record](OPENAI_PLUGIN_SUBMISSION.md) |
| Anthropic plugin directory, SSTIM Reference | The hosted endpoint plus a skill | 0.3.1 live since 17 December 2026, with directory search. The first published version was 0.2.2, on 12 December, listed in Claude Code, Cowork and the Claude apps. | [Anthropic record](ANTHROPIC_PLUGIN_SUBMISSION.md) |
| This repository's Claude Code marketplace | Both Claude plugins, hosted or stdio | Installable | [`plugins/`](../../plugins/README.md) |
| mcprush.com | A listing for this repository | Claim filed 13 October; no decision recorded | [below](#mcprushcom-claim-pending) |
| [Glama connector](https://glama.ai/mcp/connectors/io.github.w3c-cg/sstim-reference) | The hosted endpoint, scored by Glama | Listed by Glama from the registry entry, 29 November 2026 | [below](#community-directory-publishing) |
| [Glama server](https://glama.ai/mcp/servers/w3c-cg/sstim) | The stdio package | Listed 29 November 2026, submitted by the maintainer | [below](#community-directory-publishing) |
| Awesome Remote MCP Servers | The hosted endpoint | Pull request [#6479](https://github.com/punkpeye/awesome-remote-mcp-servers/pull/6479) open; its submission check passed | [below](#community-directory-publishing) |
| Awesome MCP Servers | The stdio package | Pull request [#21156](https://github.com/punkpeye/awesome-mcp-servers/pull/21156) open | [below](#community-directory-publishing) |
| MCP.so | | Not listed. It lists only for a $39 fee per entry (30 November 2026), and none was paid | [below](#mcpso) |

Directories that copy the registry entries without a submission (AgentAtlas,
mcptry, plug.directory, PublicMCPs, mcpservers.org, Claude Plugin Hub and
others) are listed, with the date each was checked, in
[SSTIM_PRESENCE.md](SSTIM_PRESENCE.md) §2.5.

## npm and the official MCP Registry

**Verified publication state (12 December 2026):** `@sstim/mcp@0.4.2` has
been `latest` on npm since 4 December 2026 (11:20:29 UTC), staged from
`f23c19e` by the npm workflow with a provenance attestation. It adds revised
discovery metadata, client guides, TypeScript declarations and an offline
package check. The official MCP Registry entry `io.github.w3c-cg/sstim` named 0.4.0
until 12 December, when
[GitHub Actions run #49039264320](https://github.com/w3c-cg/sstim/actions/runs/49039264320)
published 0.4.2 (23:17:49 UTC); it is now the registry's latest version.

**Earlier verified state (1 December 2026):** `@sstim/mcp@0.4.0` is
`latest` on npm (19:24:09 UTC), and `io.github.w3c-cg/sstim` 0.4.0 is the latest
version in the **official MCP Registry** (19:25:30 UTC), published by
[GitHub Actions run #46726109490](https://github.com/w3c-cg/sstim/actions/runs/46726109490).
It adds `sstim_validate` and `sstim_compare_releases`, ten tools in all, and
`--about` and `--version`. It is the first release through the
[npm workflow](../../.github/workflows/publish-mcp-npm.yml) and the first with
a provenance attestation: the workflow staged it
([run #46724525920](https://github.com/w3c-cg/sstim/actions/runs/46724525920))
and the maintainer approved it with 2FA, because the trusted publisher allows
`npm stage publish` and not `npm publish` (below). Installed from npm into an
empty directory, it pulls `@sstim/core` 0.3.0 as its optional dependency, lists
ten tools, validates a Core description against 0.21.0, and reports the change
to `sstim-v:gamma40`'s definition between 0.20.0 and 0.21.0; every file in the
tarball matches `packages/sstim-mcp/`. The hosted adapter stays on 0.3.1, so
the plugins keep the four tools they were built against.

**Earlier verified state (30 November 2026):** `@sstim/mcp@0.3.3` is
`latest` on npm (uploaded 07:35 UTC), and `io.github.w3c-cg/sstim` 0.3.3 is the
latest version in the **official MCP Registry**, published by
[GitHub Actions run #46374979355](https://github.com/w3c-cg/sstim/actions/runs/46374979355). 0.3.2 did not fix Glama's sandbox:
`mcp-proxy`, which Glama runs, speaks the 2025 `initialize` handshake to the
server by default (`--upstream-protocol legacy`) and relays the 2025 reply to
the 2026 client as is, so the cache hints were still missing. 0.3.3 adds them to
the 2025 path's `tools/list` too; the 2025 schema allows extra result fields.
Installed from npm into an empty directory, 0.3.3's replies pass the official
schemas on both paths, including a 2025 reply relayed to a 2026 client. Like
0.3.0 to 0.3.2 it was published with the local token, so it carries no
provenance attestation. The hosted adapter does not use the changed code and
stays on 0.3.1.

**Earlier verified state (29 November 2026):** `@sstim/mcp@0.3.2` is
`latest` on npm (uploaded 23:32 UTC), and `io.github.w3c-cg/sstim` 0.3.2 is the
latest version in the **official MCP Registry**, published by
[GitHub Actions run #46324021707](https://github.com/w3c-cg/sstim/actions/runs/46324021707). 0.3.2 fixes one protocol bug: under
the 2026-07-28 revision a `tools/list` result must carry `ttlMs` and
`cacheScope`, which the server sent only from `server/discover`, so Glama's
Inspector, which validates results, rejected the tool list. Installed from npm
into an empty directory, 0.3.2 answered `server/discover`, `tools/list` and
`tools/call` in shapes that pass the official 2026-07-28 JSON schema, and an
initialize-based client still got the 2025 shape. Like 0.3.0 and 0.3.1 it was
published with the local token, so it carries no provenance attestation. The
hosted adapter does not use the changed code and stays on 0.3.1.

**Earlier verified state (27 November 2026):** `@sstim/mcp@0.3.1` is
`latest` on npm, and `io.github.w3c-cg/sstim` 0.3.1 is the latest version in
the **official MCP Registry**, published by
[GitHub Actions run #45942968734](https://github.com/w3c-cg/sstim/actions/runs/45942968734).
0.3.1 changes no behaviour. Its README names the hosted endpoint, which the
0.3.0 README on npm said did not exist, and the 0.21.0 release, where 0.3.0's
named 0.19.0. Installed from the registry into an empty directory, it reported
version 0.3.1, listed eight tools over stdio and answered `sstim_list_releases`
with 0.21.0 as the latest release. Like 0.3.0 it was published with the local
token rather than the workflow, so it carries no provenance attestation. The
hosted adapter in `services/sstim-mcp-remote` depends on 0.3.1 from the same
day.

**Earlier verified state (11 October 2026):** SSTIM MCP
`@sstim/mcp@0.3.0` was published on npm as `latest`. Installed from the
registry into an empty directory, its executable listed eight tools over
stdio, answered a live `sstim_list_releases` call, and refused
`sstim_submit_contribution` in an environment without the operator opt-in.
`io.github.w3c-cg/sstim` 0.3.0 was the latest version in the **official MCP
Registry**, published by [GitHub Actions run #38163932454](https://github.com/w3c-cg/sstim/actions/runs/38163932454).
0.2.0 (10 October, [run #38037758861](https://github.com/w3c-cg/sstim/actions/runs/38037758861))
remains installable.

**0.3.0 was published with a token, not through trusted publishing.** The
[npm workflow](../../.github/workflows/publish-mcp-npm.yml) reached
`npm publish` in [run #38163609338](https://github.com/w3c-cg/sstim/actions/runs/38163609338)
and got E404 on the upload: the OIDC exchange did not authorize the workflow,
which is what a missing or mismatched trusted publisher produces. The entry
cannot be read from here, because `npm trust list` answers 403 to a token that
bypasses 2FA. The same commit (`4e26a6f`) was then published with the
maintainer's local granular token, as 0.2.0 was, and its tarball shasum
(`97111d7d…`) matched the one CI had tested. 0.3.0 therefore carries no
provenance attestation. 0.3.1 to 0.3.3 went out the same way, because the
trusted publisher was still not configured. The maintainer added it on
2026-11-30 (GitHub Actions, organization `w3c-cg`, repository `sstim`,
workflow `publish-mcp-npm.yml`), so the next release goes through the
workflow and is the first to carry provenance. The token cannot read the entry
(`npm trust list` answers 403), so that release is the check.

The check came on 2026-12-01, with `@sstim/core` 0.3.0 first: the OIDC exchange
succeeded and the upload was refused with "403 OIDC permission denied for this
action". A trusted publisher allows `npm publish` only if it was chosen when
the entry was made; since 2026-09-03 the default is `npm stage publish` alone.
Both npm workflows therefore stage the version (`f113c0f`), and
`npm stage approve <id>`, which asks for the maintainer's 2FA code, publishes
it. An entry recreated with `npm publish` allowed would make the approval
unnecessary; an entry cannot be edited, only revoked and made again.

## Project ownership and attribution

- **Author and primary responsible project:** [SSTIM W3C Community Group](https://www.w3.org/community/sstim/).
- **Canonical repository:** [w3c-cg/sstim](https://github.com/w3c-cg/sstim).
- **Acknowledgement:** [BioSynCare](https://biosyncare.com), for contributions
  to and support of SSTIM's ecosystem.
- **Published npm package:** [@sstim/mcp@0.4.2](https://www.npmjs.com/package/@sstim/mcp).
- **Official registry identity:** `io.github.w3c-cg/sstim`.
- **Transport:** local stdio. The npm package and the registry entry carry no
  hosted connector; the separate hosted endpoint is listed
  [above](#where-it-is-available).
- **Licensing:** Apache-2.0 for the MCP implementation. The underlying
  ontology term content has its separately documented attribution and license.

SSTIM is developed through a W3C Community Group; it is **not** a W3C
Recommendation or a technology formally endorsed by W3C. Do not describe
BioSynCare as the owner of the standard or the registry namespace.

## Installation for public listings

**For users:** Node.js 20+ and any local stdio MCP client. From outside the
package's own source directory:

```bash
npx --yes @sstim/mcp@0.4.2
```

The command is a stdio service and waits for client requests. To configure
VS Code/Copilot, set `.vscode/mcp.json`:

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

See [per-client configurations](../../packages/sstim-mcp/README.md) for
Codex, Claude Code, Gemini CLI, Cursor, and Neovim.

## Standard directory description

**Name:** SSTIM MCP: Sensory Stimulation Reference

**Short description:** Read-only by default: MCP access to SSTIM's
versioned sensory-stimulation vocabulary, definitions, identifiers, mappings
and provenance.

**Full description (copy/paste):**

> SSTIM MCP is an open-source reference server, read-only by default, for
> SSTIM's published sensory-stimulation ontology. Give coding and research
> assistants version-qualified definitions, canonical IRIs/CURIEs,
> relationships, external vocabulary mappings, source provenance, Turtle
> validation against a published profile, a comparison of a term between two
> releases, a human-reviewed feedback path and structured proposal drafts; it
> opens a public GitHub issue only when its operator enables submission. Supports
> local stdio MCP with modern and legacy protocols.
> Authored and stewarded by the SSTIM W3C Community Group. With thanks to
> BioSynCare (https://biosyncare.com). Install with
> `npx --yes @sstim/mcp@0.4.2`.
> Source: https://github.com/w3c-cg/sstim.

**Suggested keywords:** sensory stimulation, neuroscience, auditory,
audiovisual, ontology, knowledge graphs, research, RDF, OWL, SKOS,
interoperability, reproducibility, MCP, AI coding assistant.

**Ten tools:** four knowledge tools, `sstim_list_releases`,
`sstim_search_concepts`, `sstim_get_concept` and `sstim_prepare_feedback`;
two that check work, `sstim_validate` and `sstim_compare_releases` (since
0.4.0); and four proposal tools, `sstim_draft_contribution`,
`sstim_list_contributions`, `sstim_get_contribution` and
`sstim_submit_contribution`. The hosted endpoint has the four knowledge tools
and `sstim_search_directory`. The feedback tool only generates a link, and
submission is refused unless the operator enables it and approves the exact
text.

**Example prompt:**

> Search SSTIM for binaural beats and related auditory stimulation terms.
> Return their canonical IRIs, definitions, mappings and provenance, and
> distinguish source assertions from your own inferred recommendations.

## Community directory publishing

**Glama, listed 29 November 2026.** Glama created the connector
[`io.github.w3c-cg/sstim-reference`](https://glama.ai/mcp/connectors/io.github.w3c-cg/sstim-reference)
by itself within hours of the hosted entry reaching the official registry. The
maintainer submitted the stdio package the same day, as
[`w3c-cg/sstim`](https://glama.ai/mcp/servers/w3c-cg/sstim). Their badges, in
[`services/sstim-mcp-remote/README.md`](../../services/sstim-mcp-remote/README.md),
the root README and [`packages/sstim-mcp/README.md`](../../packages/sstim-mcp/README.md),
are the backlinks the awesome lists ask for. Glama's badge image answers HTTP
200 even for a listing that does not exist, so check the page, not the badge.

**Awesome lists, pull requests opened 29 November 2026:**
[#6479](https://github.com/punkpeye/awesome-remote-mcp-servers/pull/6479) in
Awesome Remote MCP Servers (the hosted endpoint; its submission check passed)
and [#21156](https://github.com/punkpeye/awesome-mcp-servers/pull/21156) in
Awesome MCP Servers (the stdio package). The remote list requires a star from
the account opening the pull request; `ttm` starred it.

**Not yet listed:** MCP.so and other community directories. Public registry publication does not itself prove a
separate directory entry exists. Do not mark them complete without a live
listing or accepted pull request.

### mcprush.com (claim pending)

On 13 October 2026 the repository committed
[`.well-known/mcprush.com-claim.txt`](../../.well-known/mcprush.com-claim.txt)
(`4c459eb`) to claim mcprush's listing "SSTIM MCP: Sensory Stimulation
Reference" for `w3c-cg/sstim`. mcprush announces its decision by email, and no
decision is recorded here. Keep the file until the decision arrives, then
delete it. The site answers scripted requests with a challenge page, so the
listing can only be checked in a browser.

### Glama (first)

1. Open [Glama: Add MCP Server](https://glama.ai/mcp/servers/add) and sign
   in through the site's GitHub login if requested.
2. Supply `https://github.com/w3c-cg/sstim` as the source repository.
   For a monorepo, identify `packages/sstim-mcp/` and npm
   `@sstim/mcp@0.4.2` if the submission UI provides these fields.
3. Use the title and description above. The root
   [`glama.json`](../../glama.json) authorizes GitHub user `ttm` to
   **claim/manage the listing**, not to replace the Community Group as
   author.
4. Verify a real server listing and a passed inspection/quality score.
   Record its **actual** Glama URL before constructing score-badge links.

Glama's [submission FAQ](https://glama.ai/mcp/faq) describes an interactive
GitHub-based Add Server form, with scanning after submission. Repository
metadata cannot submit the form by itself. Do not fabricate a listing URL or
claim it is live because `glama.json` exists.

**Listed 29 November 2026; how Glama builds it.** Glama clones the repository
and runs the server under `mcp-proxy`. Its Dockerfile settings (Admin,
Dockerfile): build steps `[]` (the server has no dependencies), CMD arguments
`["node", "packages/sstim-mcp/server.mjs"]`, and an empty environment schema,
which keeps the operator-only GitHub token settings off a third-party host.
The generated Dockerfile names the head commit Glama last synced, so press
**sync** before **Build & Release**, or Glama rebuilds the old commit.
`mcp-proxy` speaks the 2025 handshake to the server by default and relays its
replies to 2026 clients, which is why 2025-path results must also satisfy the
2026 schema (0.3.3).

### Awesome MCP Servers (after Glama quality score)

The [punkpeye/awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers)
curated list accepts entries as GitHub pull requests from contributor forks.
Its current automated moderation expects a **working Glama listing with a
score badge**, correct language/scope icons, and a category-appropriate,
alphabetically placed entry.

Once Glama issues the real URL, fork that repo, modify the appropriate
category of `README.md`, and open a PR. A candidate listing line (replace
`REAL_GLAMA_PATH` only with the confirmed actual path) is:

```markdown
- [w3c-cg/sstim](https://github.com/w3c-cg/sstim) 📇 ☁️ 🍎 🪟 🐧 - Read-only SSTIM ontology reference MCP server for released sensory-stimulation terms, mappings and provenance; install with `npx -y @sstim/mcp@0.3.1`. [![SSTIM MCP score](https://glama.ai/mcp/servers/REAL_GLAMA_PATH/badges/score.svg)](https://glama.ai/mcp/servers/REAL_GLAMA_PATH)
```

`☁️` is appropriate because the local client reads an online concept
reference API, although the executable itself runs on the user's computer.
Use the icons/category accepted by the upstream list at submission time.

### MCP.so

**Not listed, and a listing costs money.** MCP.so's search finds nothing for
`sstim` or "sensory stimulation", so it has not imported the official registry
entries. Signed in, its submit form offers one route: a one-time $39 fee per
entry, "published immediately without review", with a badge, featured
placement and a dofollow link. Neither the form nor MCP.so's GitHub repository
(`chatmcp/mcpso`) documents a free route (checked 30 November 2026). Nothing
has been paid for or submitted.

If a listing is ever bought, the stdio package and the hosted endpoint are two
entries, each a two-field form:

- **The stdio package**, at [Submit Server](https://mcp.so/submit?type=server):
  Repository URL `https://github.com/w3c-cg/sstim`, Name
  `SSTIM MCP: Sensory Stimulation Reference`.
- **The hosted endpoint**, at [Submit Remote Server](https://mcp.so/submit?type=remote-server):
  Remote endpoint URL `https://sstim-mcp.netlify.app/mcp`, Name
  `SSTIM Reference (hosted)`, the title of its registry entry.

Neither form takes a description, so the listing text would be MCP.so's own.
Read any entry against the standard description above, and correct one that
calls the stdio server hosted or claims a clinical outcome.

### Other directories

Check each service's current rules before submitting. Maintain **one**
canonical npm package/version and **one** W3C CG GitHub source, rather than
creating separately hosted forks. Do not describe the stdio server as a
hosted public connector or assert a clinical outcome.

## Maintenance and verifiable acceptance

Each published npm tarball is **immutable**. Updating
the repository README or example files does not retroactively change the
published npm tarball; package metadata/docs will catch up at a future
intentional package release. No package version bump is required to update
the GitHub install instructions or submit directory listings.

To republish the **official registry metadata** in a future version, use
the repository's protected, manually triggered
[Publish SSTIM MCP to Official Registry workflow](../../.github/workflows/publish-mcp-registry.yml)
on `w3c-cg/sstim` main. It authenticates using GitHub Actions OIDC,
without npm tokens or personal owner credentials. First synchronize
the exact same commit to both SSTIM remotes using `make push`.
The 0.4.2 registry publication has already succeeded; do **not**
rerun publishing merely to list the same artifact elsewhere. Do run it after
each npm release of `@sstim/mcp`: 0.4.2 sat on npm for eight days while the
registry still offered 0.4.0. The whole release
order, including the hosted adapter, is in
[`packages/README.md`](../../packages/README.md#release).

Before any npm release, run `npm publish --dry-run` in `packages/sstim-mcp/`
and read its warnings. npm 11.21 removes a bin declared as `./server.mjs` at
publish while `npm pack` keeps it, which only the dry run showed before 0.3.0.

Mark public distribution complete only after the independent directories
actually show the entry or an upstream PR is accepted. Track Glama URL
and score, Awesome PR URL/merge, and MCP.so listing URL. The official
registry identity remains `io.github.w3c-cg/sstim`.
