# SSTIM remote MCP adapter (Netlify)

[![SSTIM Reference MCP connector](https://glama.ai/mcp/connectors/io.github.w3c-cg/sstim-reference/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.w3c-cg/sstim-reference)

A public, **read-only** Streamable HTTP MCP adapter for SSTIM's released Concept Reference API and its published directory of the field. This is an independently deployed service, **not** the SSTIM Workbench static site. The ontology, frozen releases, and GitHub Pages content remain the authority.

**Source**: `@sstim/mcp/client` from the published `@sstim/mcp@0.3.1` package for the four term and feedback tools; [`src/directory.mjs`](src/directory.mjs) for directory search. The endpoint reports its own version (0.4.0 since directory search), which no longer equals the package pin. **Runtime**: official MCP SDK in a stateless Netlify Function. No user accounts, user database, credentials or submission tool; it keeps aggregate usage counts only ([ADR 0069](../../docs/decisions/0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md)).

**Stewardship**: developed through the [SSTIM W3C Community Group](https://www.w3.org/community/sstim/); Community Group work is not a W3C Recommendation. Development of SSTIM and SSTIM Workbench is supported by [BioSynCare](https://biosyncare.com); this implies no W3C endorsement of BioSynCare.

**Clients**: the SSTIM Reference plugins for [ChatGPT](../../plugins/chatgpt-remote/) (published in ChatGPT's plugin directory) and [Claude](../../plugins/claude/sstim-reference/) (published in the Claude directory) use this endpoint, and any client that accepts a remote MCP server can add the URL directly. See [`plugins/`](../../plugins/README.md).

## Tools

`sstim_list_releases`, `sstim_search_concepts`, `sstim_get_concept`, `sstim_prepare_feedback` and `sstim_search_directory`. All are read-only. The local stdio package retains additional contribution draft/read/submit tools, but `sstim_submit_contribution` is intentionally **not exposed** here. Use the human-reviewed [Contribution Bridge](https://w3c-cg.github.io/sstim/contribute/) instead.

## Concept search

`sstim_search_concepts` first looks for the whole phrase, as the pinned client does: that answer, its order and its fields are the client's own. When no term contains the phrase, its words are looked up in the same release ([`src/conceptWords.mjs`](src/conceptWords.mjs), since 31 December 2026). The answer then carries `matched`, a `notice` that no term contains the phrase, `matchedWords` on each result, and `wordsNotFound` for words no term has. A term needs at least half of the telling words (`therapy`, `device` or `Hz` alone match nothing), and a word in a name counts more than one in a definition. A made-up identifier still finds nothing. Tests are in [`verification/concept-words.check.mjs`](verification/concept-words.check.mjs).

The reason: assistants send "vibroacoustic therapy device", which no label contains, and 45 of the 184 searches counted from 2 to 31 December 2026 found nothing. The npm and PyPI clients still match the whole phrase only.

## Directory search

`sstim_search_directory` (live since 17 December 2026, version 0.4.0) searches SSTIM's [sensory stimulation directory](https://w3c-cg.github.io/sstim/ecosystem/directory/) and its implementation records, from the JSON the Workbench build writes beside that page (`ecosystem/directory/index.json`). It is read-only. Every word must match; when no item matches them all, items matching some are returned and the answer says so (`matched`). Results are ordered by words matched, match strength and then name, never by record or maintainer, and each carries its source, directory entry and, where there is one, its record and profile page, with the listing notice ([ADR 0076](../../docs/decisions/0076-sstim-reference-searches-the-directory.md)). The code is [`src/directory.mjs`](src/directory.mjs) and its tests are in [`verification/directory.check.mjs`](verification/directory.check.mjs).

`DIRECTORY_TOOL_LIVE` in [`netlify/functions/mcp.mjs`](netlify/functions/mcp.mjs) turns it off again in one line. The tool reached ChatGPT and the Claude directory through new plugin versions (0.3.0), so a change to it is a change to what they reviewed.

## Usage counts

Since 29 November 2026 every JSON-RPC request is counted by UTC day, method, tool, outcome (`ok` or `error`) and the name the client software reports for itself ([ADR 0069](../../docs/decisions/0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md)), with the country Netlify geolocates the connection to, a response-time band, for searches a band of how many terms (or directory items) matched, and the SSTIM term a successful lookup, feedback link or search returned, as the catalog names it ([ADR 0070](../../docs/decisions/0070-usage-counts-record-terms-matches-speed-and-country.md)). Nothing else is stored: no IP address, user agent string, search text, other tool input or result, or identifier. The records are keys in the site's Netlify Blobs store `sstim-mcp-usage`, written by [`src/usage.mjs`](src/usage.mjs) after each response, and need no token.

The daily totals are public:

```sh
curl -s "https://sstim-mcp.netlify.app/usage?days=30"   # 1 to 90 days
```

Besides `byDay`, the read-out summarises the whole window one dimension at a time: `countries`, `speed`, `searchMatches`, `lookups`, `searchTopHits` and `feedbackTerms`. `probablePeople` repeats the totals and terms for calls from software people use interactively, so they stay visible among crawler traffic ([ADR 0071](../../docs/decisions/0071-usage-read-out-separates-probable-people.md)); the client list it matches is in [`src/usage.mjs`](src/usage.mjs). Clients named `sstim-*` are SSTIM's own tests and live checks; `byDay` includes them and the summaries leave them out. The counts measure calls, not people, and include directory reviewers and scanners. In `searchMatches`, a concept search counted under `0` failed on the whole phrase until 31 December 2026, and on its words too since then: the two are not one series. For ChatGPT and Claude the country is that of the provider's servers.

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
2. Change the `@sstim/mcp` dependency in [`package.json`](package.json) and the version named under **Source** above. Bump `serverInfo.version` in [`netlify/functions/mcp.mjs`](netlify/functions/mcp.mjs) and `version` in [`server.json`](server.json) to the endpoint's next version; since 0.4.0 it advances on its own, not with the package.
3. Run `npm install --ignore-scripts && npm test` here, then `make push` from the repository root. Netlify deploys `main` of `w3c-cg/sstim` by itself.
4. Check the deployed endpoint: `node services/sstim-mcp-remote/verification/live-smoke.mjs` from the repository root, or `gh workflow run sstim-mcp-live-smoke.yml -R w3c-cg/sstim --ref main`.
5. Publish the hosted registry entry: `gh workflow run publish-mcp-registry.yml -R w3c-cg/sstim --ref main -f entry=hosted`. It refuses to publish unless the live endpoint reports the entry's version.

## MCP Registry entry

The endpoint has its own entry in the official MCP Registry, `io.github.w3c-cg/sstim-reference` ([`server.json`](server.json)), separate from the stdio package's `io.github.w3c-cg/sstim`, so clients and catalogs that read the registry can offer it with nothing to install. The registry checks the `io.github.w3c-cg` namespace through the workflow's GitHub sign-in, not the URL.

If the tools themselves change, the ChatGPT plugin needs a new upload; see [publishing a new version](../../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md#publishing-a-new-version).
