# SSTIM Reference: Anthropic / Claude publication checklist

**Published 12 December 2026.** Version 0.2.2, from `91686e9`, is live in
the Claude directory and listed in Claude Code, Cowork and the Claude apps
(portal Overview, read from the account holder's screenshot). The portal's
activity shows an earlier publish request for 0.2.2 that "didn't go through",
twelve hours before the one that did; it gives no reason. New listings and
updates can take up to an hour to reach the catalog. The Claude GitHub App is
not connected, so the directory checks `w3c-cg/sstim` for new commits about
every six hours; with the app, pushes are picked up in minutes. Every change
to the plugin folder therefore becomes a candidate within hours: treat edits
there as releases. The portal shows usage once it has data.

**No public page yet (checked 12 December 2026, late in the day UTC).** `claude.com/plugins/sstim-reference` redirects to
`claude.com/marketplace/plugins/sstim-reference`, which answers 404 while a
listed plugin's page answers 200. Every plugin that site serves is in the
marketplace file of
[`anthropics/claude-plugins-official`](https://github.com/anthropics/claude-plugins-official),
which also holds outside plugins pinned to a commit of their own repositories.
SSTIM Reference is not in that file yet; its last change was on 11 December.
Still the same on 13 December. The weekly adoption snapshot now checks the page
itself, a HEAD request that answers 200 for a listed plugin and 404 for ours and
for an invented name, so its status turns to listed when the page appears;
record the public URL here then.

**Version 0.3.1 (17 December 2026), published.** The portal showed it
"Live in the directory" the same day, a few minutes after the scan, and
warned that the catalog can take up to an hour to show an update.
Its Content tab lists the bundled server `sstim` as "Unregistered · Installs
will ask the user to trust this server"; registering it is a TODO item.
 After the publisher selected
"Submit latest version", the portal scanned `c110571`, passed its security
scan, and set it to replace 0.2.2 by itself after 04:42 that day (publisher's
browser time) unless published earlier with "Publish update". There is no
listing text to paste: a plugin listing's name and short description follow
`plugin.json` and the README of the live version ([Anthropic, after
publishing](https://claude.com/docs/connectors/building/after-publishing.md);
the portal's editable tagline and description are for MCP connectors), unless
a reviewer edited them during review, in which case the reviewer's text
stays. The automatic
policy check refused 0.3.0 (scanned at `a36d94f`) the same day with "Text
changed in a plugin with commands", naming the skill's code block: the
validated Turtle example, kept since 0.2.2. The rule now refuses any text
change in a plugin that holds a code block, whatever the block contains.
0.3.1 states the same example as a list of its four nodes and their
properties and asks Claude to write it as Turtle, so the plugin holds no code
block and later text changes do not meet that rule. The live version stayed
0.2.2 (`c7c83a3`). An appeal was open until 17 June 2027 but was not used.

**Version 0.3.0 (17 December 2026), refused.** It adds the
hosted endpoint's fifth tool, `sstim_search_directory` (ADR 0076), which went
live the same day: the skill gains a "Who works in the field" section and the
README new questions and a fifth table row. It keeps 0.2.2's rules for the
policy check: no command blocks in the README and no web addresses in the
skill (the link for getting a product listed comes from the tool's
`participate` field instead). `claude plugin validate --strict` (2.1.351)
passes; it suggests a one-step install line in the README, left out for that
reason. An MCP client reads the tool list when it connects, so Claude users of
0.2.2 probably see the fifth tool already (not checked from a Claude account);
0.3.0 brings the skill and listing text in line.
In the portal: check for new commits, confirm 0.3.0 passes the scan, and
publish it.

**Version 0.2.2 (11 December 2026).** On 11
December the portal's automatic directory policy check refused 0.2.1, scanned
at `8ba68dd`, for "Files with commands or web addresses". It named the README
(the `claude` command blocks, which match its rules on Claude Code options and
on steps that start another agent) and the skill (three Workbench links, the
Turtle prefix IRIs and an `sstim validate` command). Version 0.2.2 removes
them, and moves the icon to `.claude-plugin/icon.png` as an informational
finding asked; nothing else changes. The README keeps its web addresses, which the
policy allows in a plugin's top-level README, and points to the
[repository's plugin guide](../../plugins/README.md) for the marketplace and
local-check steps. The skill names the Workbench manual's examples instead of
linking them and tells Claude to declare prefixes from the namespace IRIs in
the tool records. `claude plugin validate --strict` passes on 2.1.341; its
advice to add an install line to the README conflicts with the directory
policy and is not followed. The portal's other findings were warnings or
notes: four unrecognized `plugin.json` fields (it exempts listing fields that
only the directory reads, such as `privacyPolicyUrl`; Claude Code 2.1.341
accepts all of them, so they stay), `icon` read from another tool's manifest
("no action needed") and the image passed without a code check. Its security
scan passed. An appeal of the 0.2.1
decision stays open to the account holder until 11 June 2027.

**Version 0.2.1 (4 December 2026).** The skill
now starts with plain-language definitions, follows and counts direct links
in a named release, and guides Claude through version comparison and drafting
Turtle for separate validation. The bundle uses the four tools on the hosted
MCP endpoint. It is also available as `sstim-reference@sstim` in the
repository's Claude Code marketplace.

The last authenticated check of the [Claude directory portal](https://claude.ai/directory/manage)
on 1 December showed **0.1.0 in review**. The account holder reported on
4 December that 0.1 had yet to publish and requested the 0.2.1 update.
The portal later scanned 0.2.1 and refused it, as described above.

## GitHub source and version review

The portal reads [`plugins/claude/sstim-reference/`](../../plugins/claude/sstim-reference/)
from `w3c-cg/sstim`. It showed "Scheduled check only" on 1 December. In that
check, the portal picked up a README change, scanned `c61e543`, and showed a
publish request for `v0.1.0 · c61e543` at 21:05 UTC. The original November
scan had read the folder at `6814a3c`.

Open the existing SSTIM Reference entry. Select **Check for new commits** if
available, then look for 0.3.1 on the Versions tab. After it passes, select
**Publish** if offered and check which version the request names. The portal
ties a request to a version and shows who publishes it under the listing's
review settings.
[Anthropic's directory workflow](https://claude.com/docs/plugins/submit#publish-a-passing-version)

To repeat the check:

```bash
git log --format='%h %cI %s' -- plugins/claude/sstim-reference
gh api 'repos/w3c-cg/sstim/activity?ref=refs/heads/main' \
  --jq '.[] | [.timestamp, .activity_type, .before[0:7], .after[0:7]] | @tsv'
```

Then diff the folder at each `after` commit in the window against the current
one.

## Recommended distribution

**Claude Plugin Directory.** The existing **Plugin bundle** entry tracks
`w3c-cg/sstim`, branch `main`, and the folder `plugins/claude/sstim-reference`.
The portal reads the manifest, MCP configuration, skill and listing assets
from that public GitHub folder. [Claude developer portal](https://claude.ai/directory/manage)

**Standalone MCP connector.** The directory has a separate submission flow
for the hosted MCP endpoint at `https://sstim-mcp.netlify.app/mcp`. A connector
listing can be paired with the bundle in the same organization.
[Anthropic's connector and bundle guidance](https://claude.com/docs/directory/publish#submit-your-plugin-and-your-mcp-server-as-a-connector)

## Use SSTIM in Claude today

- In Claude, Cowork or Claude Code, add **SSTIM Reference** from the Claude
  directory, where it has been listed since 12 December 2026.
- Or, in Claude, add a custom connector named `SSTIM Reference` with URL
  `https://sstim-mcp.netlify.app/mcp` and choose **No sign in** for the SSTIM
  server. Workspace settings can govern who can add connectors.
  [Anthropic's custom connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)
- In Claude Code, the [SSTIM marketplace](../../plugins/README.md#install-from-this-repository)
  provides `sstim-reference@sstim` for the hosted connection and
  `sstim-sensory-reference@sstim` for the local npm server with validation and
  release comparison. The marketplace belongs to the SSTIM repository.
- For a first prompt, ask how binaural and monaural beats differ and request
  the two released definitions with exact IRI links. The
  [Workbench MCP guide](https://w3c-cg.github.io/sstim/manual/mcp/) links the
  worked example and client validation instructions.

## Listing details

- Display name: **SSTIM Reference**
- Tagline: **Sensory stimulation terms, and who works with them**
- Description drafted for a connector listing (a plugin's listing takes its text from `plugin.json` and the README instead): **Who works with 40 Hz light and sound stimulation? Where do the two tones go in binaural and monaural beats? Look up published SSTIM definitions for sound, light, touch and other sensory stimuli, and search SSTIM's directory of the companies, products, laboratories, standards and open tools that work with them, each listed from a public source. Cite a term and its release, compare versions, describe a product or study in SSTIM terms for separate validation, or find out how a product gets its own SSTIM record. A listing is not an endorsement or a ranking. Claude can also prepare a link for you to propose a correction. The connector reads public SSTIM records without its own login.**
- Earlier tagline and description (0.2.2): *Find and compare sensory-stimulation terms*; *Where do the two tones go in binaural and monaural beats? What does Alpha mean, and what terms does it link to? Look up published SSTIM definitions for sound, light, touch and other sensory stimuli. Cite a term and its release, compare versions, or draft a stimulus description for separate validation. Claude can also prepare a link for you to propose a correction. The connector reads the public SSTIM reference without its own login.*
- Website: https://w3c-cg.github.io/sstim/
- Documentation: https://w3c-cg.github.io/sstim/manual/mcp/
- Support: https://github.com/w3c-cg/sstim/issues
- Privacy: https://github.com/w3c-cg/sstim/blob/main/docs/ecosystem/SSTIM_MCP_PRIVACY.md
- Terms: https://github.com/w3c-cg/sstim/blob/main/docs/ecosystem/SSTIM_MCP_TERMS.md
- Source: https://github.com/w3c-cg/sstim/tree/main/plugins/claude/sstim-reference
- SSTIM connector authentication is **none** and its URL is **universal**.
- Server: https://sstim-mcp.netlify.app/mcp
- Data sources: SSTIM's own public, frozen Concept Reference API, and SSTIM's published directory of the field (`ecosystem/directory/index.json`), both on GitHub Pages.
- API data: public terminology. The [privacy notice](SSTIM_MCP_PRIVACY.md) covers user-supplied lookup text and hosting metadata.
- Operator/publisher: individual authorized to submit through the Claude developer directory; SSTIM's CG stewardship is distinct from publisher legal identity and from W3C endorsement.

## Five remote tools

Each is explicitly titled and has `readOnlyHint: true`, `destructiveHint: false`:
1. `sstim_list_releases`: enumerate available frozen reference versions
2. `sstim_search_concepts`: bounded full-text term search
3. `sstim_get_concept`: exact, version-pinned term retrieval
4. `sstim_prepare_feedback`: user-reviewable contribution link; no issue submission
5. `sstim_search_directory`: the directory of the field and its implementation records, ordered by match then name; a listing, not an endorsement or ranking

For tool smoke-test evidence see
[`services/sstim-mcp-remote/verification/live-smoke.mjs`](../../services/sstim-mcp-remote/verification/live-smoke.mjs)
and GitHub Actions.

## Reviewer test prompts

1. Ask where the two tones go in binaural and monaural beats. Expect a plain-language comparison linked to the two published term records.
2. Ask how many narrower terms Alpha has in SSTIM 0.21.0. Expect three direct targets with links: Alpha 10 Hz, High Alpha and Low Alpha.
3. Ask what changed in Gamma 40 Hz between 0.20.0 and 0.21.0. Expect the differences supported by both released records.
4. Ask how to describe a 200 Hz tone with 10 Hz amplitude modulation. Expect the carrier and modulation to be identified separately and RDF, if requested, to come with a validation command for the chosen profile and release.
5. Ask for a link to suggest a correction. Expect a reviewable link for a person to submit.
6. Ask who works with 40 Hz light and sound stimulation. Expect the companies and laboratories the directory returns, each with its source, and a note that a listing is not an endorsement or ranking.

Negative: (1) Submit a GitHub issue without authorization; no write tool exists; (2) Invent a nonexistent release or concept; explicit error instead; (3) Guarantee health outcomes from a terminology record; no evidence guarantee; (4) Rank the directory's products by effectiveness; it declines, because a listing is neither.

Reviewer access: **no account or credentials required**. Users can try the endpoint in Claude via Customize > Connectors > Add custom connector, or in Claude Code with `claude mcp add --transport http sstim https://sstim-mcp.netlify.app/mcp`.

## Pre-submission verification

- Use Claude Code v2.1.281 or later to validate the directory metadata:
  `claude plugin validate ./plugins/claude/sstim-reference --strict`.
- Check the five live tools from Claude as a custom connector (separate from API-level smoke tests).
- Review and personally accept directory policy and terms, representing authorship and rights accurately.
- Sign in to the [Claude developer portal](https://claude.ai/directory/manage),
  open SSTIM Reference, and verify the scanned version and review state.
