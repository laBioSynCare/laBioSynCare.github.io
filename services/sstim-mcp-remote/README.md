# SSTIM remote MCP adapter (Netlify)

[![SSTIM Reference MCP connector](https://glama.ai/mcp/connectors/io.github.w3c-cg/sstim-reference/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.w3c-cg/sstim-reference)

A public, **read-only** Streamable HTTP MCP adapter for SSTIM's existing released Concept Reference API. This is an independently deployed service, **not** the SSTIM Workbench static site. The ontology, frozen releases, and GitHub Pages content remain the authority.

**Source**: `@sstim/mcp/client` from the published `@sstim/mcp@0.3.1` package. **Runtime**: official MCP SDK in a stateless Netlify Function. No user accounts, user database, credentials or submission tool; it keeps aggregate usage counts only ([ADR 0069](../../docs/decisions/0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md)).

**Stewardship**: developed through the [SSTIM W3C Community Group](https://www.w3.org/community/sstim/); Community Group work is not a W3C Recommendation. Development of SSTIM and SSTIM Workbench is supported by [BioSynCare](https://biosyncare.com); this implies no W3C endorsement of BioSynCare.

**Clients**: the SSTIM Reference plugins for [ChatGPT](../../plugins/chatgpt-remote/) (published in ChatGPT's plugin directory) and [Claude](../../plugins/claude/sstim-reference/) (published in the Claude directory) use this endpoint, and any client that accepts a remote MCP server can add the URL directly. See [`plugins/`](../../plugins/README.md).

## Tools

`sstim_list_releases`, `sstim_search_concepts`, `sstim_get_concept`, and `sstim_prepare_feedback`. All are read-only. The local stdio package retains additional contribution draft/read/submit tools, but `sstim_submit_contribution` is intentionally **not exposed** here. Use the human-reviewed [Contribution Bridge](https://w3c-cg.github.io/sstim/contribute/) instead.

## Directory search (built, not yet offered)

`sstim_search_directory` searches SSTIM's [sensory stimulation directory](https://w3c-cg.github.io/sstim/ecosystem/directory/) and its implementation records, from the JSON the Workbench build writes beside that page (`ecosystem/directory/index.json`). It is read-only, orders results by match strength and then name, never by record or maintainer, and returns each item's source, directory entry and, where there is one, its record and profile page, with the listing notice ([ADR 0076](../../docs/decisions/0076-sstim-reference-searches-the-directory.md), proposed). The code is [`src/directory.mjs`](src/directory.mjs) and its tests are in [`verification/directory.check.mjs`](verification/directory.check.mjs).

The public endpoint does not offer it yet: `DIRECTORY_TOOL_LIVE` in [`netlify/functions/mcp.mjs`](netlify/functions/mcp.mjs) is `false`, because ChatGPT and the Claude directory reviewed four tools. Switch it on in one commit together with:

1. a new ChatGPT plugin version and tool scan ([publishing a new version](../../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md#publishing-a-new-version));
2. the Claude listing's tool list and data-source line, then the portal check ([Anthropic checklist](../../docs/ecosystem/ANTHROPIC_PLUGIN_SUBMISSION.md));
3. the [privacy notice](../../docs/ecosystem/SSTIM_MCP_PRIVACY.md), which then names the directory as a second public source;
4. [`live-smoke.mjs`](verification/live-smoke.mjs), [`server.json`](server.json) and the hosted registry entry, the tool map in `scripts/adoption-snapshot.mjs`, and the tool count in this README and in CLAUDE.md;
5. ADR 0076's status.

## Usage counts

Since 29 November 2026 every JSON-RPC request is counted by UTC day, method, tool, outcome (`ok` or `error`) and the name the client software reports for itself ([ADR 0069](../../docs/decisions/0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md)), with the country Netlify geolocates the connection to, a response-time band, for searches a band of how many terms matched, and the SSTIM term a successful lookup, feedback link or search returned, as the catalog names it ([ADR 0070](../../docs/decisions/0070-usage-counts-record-terms-matches-speed-and-country.md)). Nothing else is stored: no IP address, user agent string, search text, other tool input or result, or identifier. The records are keys in the site's Netlify Blobs store `sstim-mcp-usage`, written by [`src/usage.mjs`](src/usage.mjs) after each response, and need no token.

The daily totals are public:

```sh
curl -s "https://sstim-mcp.netlify.app/usage?days=30"   # 1 to 90 days
```

Besides `byDay`, the read-out summarises the whole window one dimension at a time: `countries`, `speed`, `searchMatches`, `lookups`, `searchTopHits` and `feedbackTerms`. `probablePeople` repeats the totals and terms for calls from software people use interactively, so they stay visible among crawler traffic ([ADR 0071](../../docs/decisions/0071-usage-read-out-separates-probable-people.md)); the client list it matches is in [`src/usage.mjs`](src/usage.mjs). Clients named `sstim-*` are SSTIM's own tests and live checks; `byDay` includes them and the summaries leave them out. The counts measure calls, not people, and include directory reviewers and scanners. For ChatGPT and Claude the country is that of the provider's servers.

## Netlify deployment (live since 2026-11-17)

1. In the Netlify Free-plan team, use project `sstim-mcp` (site ID `b5681e47-3190-4366-8815-504899d12108`).
2. Connect the **w3c-cg/sstim** GitHub repository to this *new*, independent Netlify site.
3. Set **Base directory** to `services/sstim-mcp-remote` and production branch `main`. Netlify will read this directory's `netlify.toml`, install package dependencies, and bundle `netlify/functions/mcp.mjs`.
4. Keep the project public and on the Free plan. Do not configure tokens or GitHub Issues write secrets.
5. The endpoint `https://sstim-mcp.netlify.app/mcp` is **deployed and live smoke-tested** in [GitHub Actions](https://github.com/w3c-cg/sstim/actions/runs/44186545274), and again on 27 November 2026 after the 0.3.1 update ([run](https://github.com/w3c-cg/sstim/actions/runs/46063884648)). The root page is informational; MCP requests use POST.
6. OpenAI's domain verification is done: the token OpenAI issued is committed as `public/.well-known/openai-apps-challenge` (`807eb41`, 17 November 2026) and served at `/.well-known/openai-apps-challenge`. Keep the file. Any new challenge must again be the exact string OpenAI supplies; never fabricate one.
7. The reviewer walkthrough is served at `/review/`. [`sstim-review-recording.yml`](../../.github/workflows/sstim-review-recording.yml) records it from a real browser session making live MCP calls and commits the video to `public/review/`.

Do not attempt to host this on GitHub Pages: the MCP endpoint needs server-side POST handling, while the [Concept Reference API](https://w3c-cg.github.io/sstim/api/v1/index.json) remains static.

## Local tests

```sh
cd services/sstim-mcp-remote
npm install --ignore-scripts
npm test
npx netlify dev --framework '#static' --dir public
```

The two flags stop `netlify dev` from asking which framework command to run. Locally, usage counts go to a sandbox store and `/usage` reads them back.

Use `npx @modelcontextprotocol/inspector` with Streamable HTTP at `http://localhost:8888/mcp`, or point a compatible MCP client directly to the public HTTPS URL after deployment. Validate `tools/list` and a release-pinned lookup. The separate GitHub Actions live smoke workflow also checks the deployed HTTPS endpoint end to end, including `/usage`. It runs daily at 06:23 UTC, on dispatch, and when its own files or the functions change.

### Data and safety

This endpoint reads public ontology metadata only. Search strings and term identifiers are sent to the hosting function and used to access the public GitHub Pages API; no user-submitted clinical or confidential data should be entered. The adapter stores only the aggregate usage counts described above; hosting providers may retain operational request logs. Provider rate limiting is configured. Outputs are published reference records, not clinical advice or independent efficacy evidence.

See [privacy](../../docs/ecosystem/SSTIM_MCP_PRIVACY.md), [terms](../../docs/ecosystem/SSTIM_MCP_TERMS.md), and [OpenAI review prep](../../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md).

## Update to a new `@sstim/mcp` release

The adapter imports `@sstim/mcp/client` from npm, so a new MCP release reaches it only when the pin moves:

1. Wait until npm serves the new version (`npm view @sstim/mcp version`).
2. Change the `@sstim/mcp` dependency in [`package.json`](package.json), `serverInfo.version` in [`netlify/functions/mcp.mjs`](netlify/functions/mcp.mjs), `version` in [`server.json`](server.json), and the version named under **Source** above.
3. Run `npm install --ignore-scripts && npm test` here, then `make push` from the repository root. Netlify deploys `main` of `w3c-cg/sstim` by itself.
4. Check the deployed endpoint: `node services/sstim-mcp-remote/verification/live-smoke.mjs` from the repository root, or `gh workflow run sstim-mcp-live-smoke.yml -R w3c-cg/sstim --ref main`.
5. Publish the hosted registry entry: `gh workflow run publish-mcp-registry.yml -R w3c-cg/sstim --ref main -f entry=hosted`. It refuses to publish unless the live endpoint reports the entry's version.

## MCP Registry entry

The endpoint has its own entry in the official MCP Registry, `io.github.w3c-cg/sstim-reference` ([`server.json`](server.json)), separate from the stdio package's `io.github.w3c-cg/sstim`, so clients and catalogs that read the registry can offer it with nothing to install. The registry checks the `io.github.w3c-cg` namespace through the workflow's GitHub sign-in, not the URL.

If the tools themselves change, the ChatGPT plugin needs a new upload; see [publishing a new version](../../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md#publishing-a-new-version).
