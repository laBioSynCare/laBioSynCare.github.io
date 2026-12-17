# ADR 0076: SSTIM Reference can search the directory, switched on with its directory reviews

**Status:** Accepted · 2026-12-17 · built and tested with the tool switched
off, then switched on the same day at the maintainer's request ("also enable
this functionality"), together with ChatGPT and Claude plugin versions 0.3.0
that describe it and the hosted endpoint's version 0.4.0. Their directory
reviews follow the uploads. Changes no term, shape or release. Builds on
[ADR 0062](0062-sensory-stimulation-ecosystem-contributor.md),
[ADR 0069](0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md),
[ADR 0070](0070-usage-counts-record-terms-matches-speed-and-country.md) and
[ADR 0075](0075-product-profiles-quote-their-owner.md).

## Context

The product showcase of 2026-12-16 asks an AI assistant what SSTIM knows about
a product, and has to answer "planned" for two of its five questions: SSTIM
Reference, the hosted MCP endpoint behind the ChatGPT and Claude listings,
reads only the frozen Concept Reference API. A search for "BioSynCare" returns
nothing, and so would a search for any company in the directory. An assistant
can explain what 40 Hz light stimulation is, from SSTIM's terms, but cannot say
who in the field works with it, although SSTIM publishes exactly that listing
at `/ecosystem/directory/`.

Two things stood in the way. The directory existed only as a web page, and the
hosted endpoint's tools are what the ChatGPT and Claude directories reviewed:
four tools, one frozen data source. A fifth tool reaches ChatGPT users only
through a new reviewed version, and the Claude listing states four tools.

## Decision

1. **The directory is published as data.** The build writes
   `ecosystem/directory/index.json` beside the page
   (model `sstim-ecosystem-directory-v1`, `src/ui/ecosystem/directoryFeed.js`):
   every directory entry, every committed implementation record (with
   `listed: false` where the directory does not list it), each record's
   identity facts and profile page, the vocabulary of kinds, senses, review
   states and eras, and a notice that a listing is not endorsement, ranking or
   conformance. It carries the record layer only: the owner's quoted claims
   stay on the profile page, as ADR 0075 decided for JSON-LD.

2. **One read-only tool, `sstim_search_directory`,** searches it by words, kind,
   sense, or "has a record". Function words (and, with, which) and plurals are
   reduced first, because assistants send questions, not keywords. Every word
   must match; when nothing matches them all, items matching some are
   returned, most words first, and the result says so. Order is match strength
   (a word in the name counts more than one in the summary), then name. Nothing
   else moves an item: not having a record, not being a product, not who
   maintains it. Each result carries its source, its directory entry and, when
   it has one, its record and profile page, with the feed's notice.

3. **The feed is cached for ten minutes,** not forever as the frozen API is,
   because it follows the committed directory.

4. **Usage counting extends ADR 0070 by the smallest step.** A directory search
   is counted by tool, outcome and how many items matched, in the existing
   bands. Which entry came up is not counted, so no company, person or product
   gains a usage tally.

5. **It is switched on as a release, not by a push.** The tool is registered
   only when `DIRECTORY_TOOL_LIVE` in
   `services/sstim-mcp-remote/netlify/functions/mcp.mjs` is true, and it is
   false. Netlify deploys `main` by itself, so the switch is what keeps the
   public tool list equal to the reviewed one. Switching it on is one commit,
   made together with:
   - a new ChatGPT plugin version and tool scan
     ([OPENAI_PLUGIN_SUBMISSION.md](../ecosystem/OPENAI_PLUGIN_SUBMISSION.md#publishing-a-new-version));
   - the Claude listing's tool list and data-source line, and the portal check
     ([ANTHROPIC_PLUGIN_SUBMISSION.md](../ecosystem/ANTHROPIC_PLUGIN_SUBMISSION.md));
   - the [privacy notice](../ecosystem/SSTIM_MCP_PRIVACY.md), which then names a
     second public source;
   - the live smoke test, `server.json` and the hosted registry entry;
   - CLAUDE.md's description of the endpoint's tools;
   - and this ADR's status.

## Alternatives considered

- **Widen `sstim_search_concepts` to return directory entries.** Rejected: it
  would mix terms and organizations in one result, change a reviewed tool's
  meaning without changing its schema, and break the rule that the tool
  returns release-qualified terms.
- **Put the directory under `/api/v1/`.** Rejected: that API is derived only
  from frozen releases, and its clients rely on that.
- **Add the tool to the `@sstim/mcp` package first.** Deferred, not rejected:
  the package needs an npm release with the maintainer's two-factor approval,
  and the hosted adapter pins 0.3.1. The adapter's own client is small; the
  stdio package can import the same feed later (TODO).
- **Switch it on now.** Rejected for this change: it would show both
  directories a tool their reviewers have not seen.

## Consequences

- An assistant using SSTIM Reference can answer "who works with 40 Hz light
  stimulation?" or "which products have an SSTIM record?" from SSTIM's own
  listing, with sources. Until an independently owned product is recorded,
  every record it returns belongs to a project of SSTIM's maintainer, and the
  entries say so.
- Every answer it gives about a product comes with the listing notice, and a
  record never reads as a statement of what a product delivers.
- The directory becomes reusable by anyone: the JSON is public, linked from
  the directory page and from llms.txt, with no key.
- The showcase's product questions to SSTIM Reference change from planned to
  recorded calls of the live tool.
