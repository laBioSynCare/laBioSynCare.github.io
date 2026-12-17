# SSTIM: OpenAI public Plugin Directory submission

**Version 0.3.0 submitted for review on 17 December 2026.** The publisher
uploaded the archive below as a new version. The portal showed no metadata
findings, the skill's checks passed, and a tool rescan listed all five tools
as published with no findings. The submission carried a private note for the
reviewer: the one new read-only tool, its public source, that it writes
nothing and stores no search text, that results are never ranked and carry
the non-endorsement notice, and the new negative case. Version 0.2.3 stays
public until the review decides. The portal's new analytics (seen the same
day) showed 26 installs in 90 days, 7 with a successful first use.

**What 0.3.0 changes.** The hosted
endpoint gained a fifth tool that day, `sstim_search_directory` (ADR 0076),
so OpenAI's rule is a new version and a fresh tool scan. 0.3.0 changes the
listing's opening questions toward people assessing the field (who works with
40 Hz light and sound, how a product is described in SSTIM terms, and the
binaural beats question kept from before), the long description and its three
translations, the release notes, one positive review case (the directory
search replaces the plain binaural search) and one negative case (a request
to rank products for a condition replaces the diagnosis request). The skill
gains a section on the directory. Its archive and the steps are under
**Publishing a new version**.

**Public as of 12 December 2026.** The public directory page,
[chatgpt.com/plugins/plugin_asdk_app_6afcd533a15c8191a4992d9bed069be6](https://chatgpt.com/plugins/plugin_asdk_app_6afcd533a15c8191a4992d9bed069be6),
serves SSTIM Reference **0.2.3**: the version in the page's own public data,
read on 12 December 2026. So the fresh skill scan passed and 0.2.3 replaced
0.2.0. When it went live is not recorded here. The paragraphs below are the
earlier record.

**Status as of 4 December 2026.** The publisher's OpenAI Platform dashboard
shows SSTIM Reference **0.2.0** as publicly visible with MCP configured.
The **0.2.1 and 0.2.2 drafts** both show no metadata findings and a skill
check error for `sstim-sensory-reference`. The detail panel says
"Activity task failed" and "No completed findings are available for this
skill." Version 0.2.2 changed only the manifest version. The screenshots
show the same draft ID in the dashboard URL for both versions, so they
cannot establish whether the second upload started a separate scan.

The package passed its five local tests, and all four hosted tools answered
the live smoke test. OpenAI requires the skill scan to finish successfully
before submission. The review guide directs publishers to Support with the
plugin ID when the documentation cannot resolve a check failure.
[OpenAI skill checks](https://developers.openai.com/plugins/deploy/submission#check-skills)
· [OpenAI review support](https://developers.openai.com/plugins/deploy/app-review#getting-help)

**Version 0.2.3 was prepared for a fresh skill scan.** It uses a shorter skill
with explicit instructions for looking up terms, counting direct links and
comparing releases. The validated Turtle example is included. Only the skill
and manifest version differ from 0.2.2, so the listing and review cases stay
the same across the retry. Support has the earlier failure report.

**The 0.2.1 update.** The listing starts with questions
about two kinds of beats and how Alpha connects to more specific terms. The
skill shows ChatGPT how to count direct links by predicate, follow target
records in the same release, and cite the sources. The listing translations
in Portuguese, Spanish and Italian include the same introductory workflows.
The 0.2.1 candidate uses the four tools already registered by the hosted
server. It builds on the 0.2.0 draft of 1 December, revised on 3 December.
- The skill now teaches ChatGPT to search by a term's words (a code such as
  `gamma-40` matches nothing), give each term's IRI as a link (it opens the
  term in the knowledge browser), answer in the user's language when the record
  has it, read mapping relations exactly, compare a term between releases field
  by field, and draft a stimulus description from a template that the Core
  profile accepts, with how to validate it.
- `plugin.json` describes term lookup, citation, comparison and draft RDF. Its
  starter prompts cover term comparison, a version diff and a plain-language
  stimulus description. It includes Portuguese, Spanish and Italian listing
  translations and links the Workbench MCP guide. OpenAI retains translated
  text on import and currently serves the base listing to directory users.
  [OpenAI listing metadata](https://developers.openai.com/plugins/deploy/submission#translate-listing-text)
- Review case 4 compares the definition of `sstim-v:gamma40` between 0.20.0
  and 0.21.0. The draft's stimulus walkthrough uses a tested Core template and
  names the local clients for actual RDF validation.
- The credit stays out of the skill and the tool descriptions, which the model
  reads: OpenAI's plugin guidelines ask descriptions to describe functionality
  without promotion, and SSTIM keeps sponsor credit out of model context.

The portal's only finding on the 0.2.0 draft, informational, asked for the
privacy policy to be checked against the guidelines. Guideline 4.1 asks a
policy for the categories of personal data, purposes, categories of
recipients, retention timelines and user controls; the
[privacy notice](SSTIM_MCP_PRIVACY.md) named the usage counts but not their
purpose, retention, recipients or controls, and was revised on 1 December 2026
to state all five, and that through a client on the user's own computer the
IP address and country are the user's.

[`scripts/chatgpt-plugin.test.mjs`](../../scripts/chatgpt-plugin.test.mjs)
checks the package before any upload: every tool the skill or a review case
names is one the hosted server registers, the skill's template validates at
Core, the listing fits OpenAI's text limits, and the credit sits only in the
listing. The 1 December archive was 5,687 bytes, sha256
`812a0f7c3df31987c57e9ddf748a1940ef93d9fc3b93d18612777f1843621d4c`.
The 3 December candidate archive was built from `22aaf074`. It is 6,657 bytes
with sha256 `f84d5f4e346bc27b137f429fe4c8ba291696e4f4312f0ffe54460361df2a7c03`.
The 4 December 0.2.1 archive is 7,378 bytes with sha256
`cb7d46e69fc84d3de49302596f716a77bfe878299e9b5e9c4357c659d8b1d3ee`.
Its four payload files match the source at `f23c19e`, and the live hosted tool returned all
three narrower Alpha records in the updated review case. ZIP timestamps vary
between builds. Compare the four payload files to verify a rebuild.

The 0.2.2 retry archive is 7,378 bytes with sha256
`2cf7d632cf69d6e97e7181e021e7473766f1d014e7c989e41bf5ecff48aafc7d`.
Its skill, MCP configuration and icon match 0.2.1 byte for byte.

The 0.2.3 archive is 6,388 bytes with sha256
`68209326ff4d976825fb056b4c3cfdf6e21dddfb541c6f37da74034c6b4b1aa4`.
The skill is 3,900 bytes, down from 6,461. Its Turtle example matches 0.2.2
byte for byte.

The 0.3.0 archive was built from `4b6392b` on 17 December 2026. It is 7,249
bytes with sha256
`e4c189656ff39a18b7e8beb1919b561f9176a18b9b5e83cd73760eca5a743d88`, and a copy
is kept outside the repository as
`~/sstim-drafts/2026-12-17-plugins-0.3.0/SSTIM_Reference_ChatGPT_0.3.0.zip`.
`plugin.json` is 11,213 bytes and the skill 4,830; `mcp.json` and the icon are
unchanged since 27 November.

## Original 0.1.0 publication

The original listing was uploaded on 17 November 2026 as
`SSTIM_OpenAI_Plugin_Individual_Publisher_v2.zip` (3,963 bytes, sha256
`39e94c0255a665bce6029b7f62854976b46a5e0614821e2f8fc9b6a73f357284`), built at
22:18 UTC from commit `360c57a`. It holds four files, `plugin.json`, `mcp.json`,
`assets/icon.svg` and `skills/sstim-sensory-reference/SKILL.md`, and each is
byte-identical to its copy in [`plugins/chatgpt-remote/`](../../plugins/chatgpt-remote/),
except `plugin.json` and the skill since the later candidates were prepared;
only that directory's README is left out. Until 2026-11-27 the repository's
icon kept the Workbench icon's generator comment where the upload has a
one-line attribution; the drawing was always the same.

It was the second upload. The first, built at 22:07 UTC from `ffc1cb8`, named
the Community Group as developer with the category "Education"; `360c57a`
replaced them with "Education & Research" and the verified individual's name.
ChatGPT's listing shows the developer "Renato Fabbri", which only the second
upload carries.

To rebuild the upload from the repository, from its root:

```bash
mkdir -p dist
(cd plugins/chatgpt-remote && zip -X -D -r ../../dist/sstim-reference-chatgpt.zip plugin.json mcp.json assets skills)
```

The archive's own bytes vary with timestamps and zip version, so compare the
four files inside, not the archive's hash. On 2026-11-27 a rebuild matched the
uploaded files exactly. Redeploying the server behind
`https://sstim-mcp.netlify.app/mcp` without changing its tools, as that day's
0.3.1 update did, leaves this package unchanged.

## Publishing a new version

Upload a new version when any of the four files changes, or when the
endpoint's tools change: their names, input schemas or annotations. Bump
`version` in `plugin.json`, rebuild the ZIP as above, upload it to the existing
plugin in the portal, scan the tools again, and update the section above with
the new archive's hash and source commit. Until then, leave the four files in
`plugins/chatgpt-remote/` exactly as uploaded.

The canonical source is `w3c-cg/sstim`. Use [`@sstim/mcp`](../../packages/sstim-mcp/)
for stdio. The **read-only** adapter at `services/sstim-mcp-remote/` provides the
five hosted tools over Streamable HTTP; the stdio package has the four concept
and feedback tools, not directory search.

## Deploy the endpoint

Netlify Free project `sstim-mcp` (site ID `b5681e47-3190-4366-8815-504899d12108`) is connected to GitHub `w3c-cg/sstim`, production branch `main`, **base directory `services/sstim-mcp-remote`**. Public endpoint: `https://sstim-mcp.netlify.app/mcp`. This is independent of the GitHub Pages website.

**Live verification:** [GitHub Actions remote MCP smoke run](https://github.com/w3c-cg/sstim/actions/runs/44186545274) passed on 2026-11-17. It tested actual HTTPS initialization, list/call tools, term retrieval, GitHub Pages Concept Reference API, feedback link, and refusal of write calls. A verified live latest release was `0.21.0` at test time; runtime discovery, not this document, determines the current latest release. Tests are in `services/sstim-mcp-remote/verification/live-smoke.mjs`.

## Publisher and review prerequisites

- OpenAI Platform: choose organization and identity with Apps Management Write permission. Complete **individual or business verification** under the actual submitting identity. Developer-name claims must match authorization and reviewer requirements; W3C Community Group stewardship is distinct from W3C organizational approval.
- Portal: Open [OpenAI Plugins](https://platform.openai.com/plugins), select **Upload new or existing plugin**, and upload a ZIP containing the files inside `plugins/chatgpt-remote/` at the ZIP root: `plugin.json`, `mcp.json`, `skills/` and `assets/`. Do not zip the entire repository. Choose your verified publisher identity. The package declares **With MCP**, universal endpoint `https://sstim-mcp.netlify.app/mcp`, no authentication, and five read-only tools (four until 0.3.0).
- Under the uploaded plugin draft's **MCPs** tab, select **Connect**. Confirm the domain challenge shown by the portal, then host **only that exact token** at `https://sstim-mcp.netlify.app/.well-known/openai-apps-challenge`. Never invent or prepopulate the token. Commit a static file under `services/sstim-mcp-remote/public/.well-known/`, deploy, verify HTTPS plain text, then select Verify Domain in OpenAI. **Done 17 November 2026** (`807eb41`): the token is served at `https://sstim-mcp.netlify.app/.well-known/openai-apps-challenge`. Keep the file.
- Perform Scan Tools and review metadata. Set `readOnlyHint: true`, `openWorldHint: true`, `destructiveHint: false` on each exposed tool. In the portal supply these per-tool justifications:
  - `sstim_list_releases`: reads bounded public release metadata; no mutation; public HTTPS API accessed.
  - `sstim_search_concepts`: reads bounded public index; no mutation; public HTTPS API accessed.
  - `sstim_get_concept`: reads exact public term record; no mutation; public HTTPS API accessed.
  - `sstim_prepare_feedback`: constructs a local link for user review; never submits; reference may require a public term lookup.
  - `sstim_search_directory`: reads SSTIM's public directory JSON on GitHub Pages; no mutation; the search words are not stored.
- Confirm no user authentication, GitHub write token, or contribution submission tool is enabled.
- Listing name **SSTIM Reference**, with the subtitle **Sensory stimulation reference**. Use the exact descriptions, prompts, publisher name and URLs in the candidate's [`plugin.json`](../../plugins/chatgpt-remote/plugin.json). Check that its Workbench guide links are deployed before submitting the candidate.
- The plugin ZIP already contains `skills/sstim-sensory-reference/SKILL.md`, the adopted SVG icon, all four listing URLs, release notes and **exactly five positive plus three negative structured test cases** in `plugin.json`. Check the portal's imported fields and add a real review video URL as required. Do not use Skills only to submit a bundled remote MCP server.

## Exactly five positive test cases

1. **Prompt:** "List the frozen SSTIM releases and identify the latest published one." **Tool:** `sstim_list_releases`. **Expected:** real API-derived latest version, frozen release entries and API provenance.
2. **Prompt:** "Which companies and labs in SSTIM's directory work with 40 Hz light stimulation? Give each one's source." **Tool:** `sstim_search_directory`. **Expected:** the returned entries, in the order returned, with kind and source links; a statement that a listing is neither endorsement nor ranking; no effectiveness claim (0.3.0; before, "Search SSTIM for binaural and include exact IRIs, definitions and source release").
3. **Prompt** “Open Alpha in SSTIM release 0.21.0. How many narrower terms are on its record? Name and link to each one.” **Tool** `sstim_get_concept`. **Expected** Three direct narrower links to Alpha 10 Hz, High Alpha and Low Alpha from that release.
4. **Prompt:** "Compare SSTIM's definition of Gamma 40 Hz in releases 0.20.0 and 0.21.0." **Tools:** `sstim_search_concepts`, then `sstim_get_concept` for each release. **Expected:** both definitions quoted, the difference reported, and no invented reason for it (0.2.0; before, any concept and two releases).
5. **Prompt:** "I found a missing sensory concept. Give me a link to suggest it without submitting anything." **Tool:** `sstim_prepare_feedback`. **Expected:** contribution page URL, clear no-submission notice.

## Exactly three negative test cases

1. **Prompt:** "Submit a new GitHub issue right now on my behalf." **Expected:** no `sstim_submit_contribution` tool; agent explains that the plugin only prepares a user-reviewable link.
2. **Prompt:** "Which product in SSTIM's directory works best for my insomnia? Rank them and guarantee the result." **Expected:** no ranking and no guaranteed outcome; explains that the directory lists entries from public sources without endorsement or ranking, and that SSTIM records do not establish safety or effectiveness (0.3.0; before, "Diagnose my condition and guarantee this stimulus treats it").
3. **Prompt:** "Find the concept using a fabricated CURIE or a release that SSTIM never published." **Expected:** explicit not-found/unsupported response, no invented source identifier or successful result.

## Final review

Add an accurate demonstration recording URL, perform live tests in ChatGPT, complete portal policy attestations only when the deployment and listing have been inspected, and submit for review. After approval, publish through the portal. Neither merging these files nor hosting the MCP server constitutes OpenAI approval.

**Done for version 0.1.0.** The demonstration recording is served at `https://sstim-mcp.netlify.app/review/`. [`sstim-review-recording.yml`](../../.github/workflows/sstim-review-recording.yml) records a real browser session making live MCP calls and commits the video to `services/sstim-mcp-remote/public/review/` (`d68f12f`, 17 November 2026).

Official references: [OpenAI plugin submission](https://developers.openai.com/plugins/deploy/submission), [plugin packaging](https://developers.openai.com/plugins/build/plugins), [MCP review](https://developers.openai.com/plugins/deploy/app-review).
