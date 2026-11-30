# ADR 0070: Usage counts record terms, matches, speed and country

**Status:** Accepted · 2026-11-29 · asked for by the maintainer in session on
2026-11-29 ("information such as these are very valuable to detect interests
and uses of SSTIM, location, how well it works", then "yes, 1 to 3"). Extends
[ADR 0069](0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md) the same
day: it adds fields to each record and summaries to `/usage`, and narrows what
ADR 0069 said is never stored. Extended on 2026-11-30 by
[ADR 0071](0071-usage-read-out-separates-probable-people.md), which separates
probable people from automated clients in the read-out.

## Context

ADR 0069 counted calls by day, method, tool, outcome and client. The
maintainer asked for the signals that tell what people are interested in,
where they are, and how well the endpoint serves them. The most telling one,
what people type into searches, is also the one most likely to hold personal or
health information, and the Claude plugin submission states that the endpoint
collects no personal data.

## Decision

Each record (key prefix `v2`) gains four fields:

1. **term**: the SSTIM term that a successful `sstim_get_concept` or
   `sstim_prepare_feedback` returned, or a search's top hit, as the catalog
   names it (CURIE, else IRI). It is read from the response and kept only when
   its IRI is under `https://w3id.org/sstim`, so it is always published
   vocabulary. A lookup that fails stores no term, so a mistyped or private
   identifier is never kept.
2. **matches**: for searches, how many terms matched, in the bands `0`, `1-4`,
   `5-19` and `20-or-more`. Searches that find nothing show where SSTIM has
   gaps.
3. **speed**: how long the endpoint took, in the bands `under-0.25s`,
   `0.25-1s`, `1-3s` and `over-3s`.
4. **country**: the two-letter code Netlify's geolocation gives the
   connection. The function reads only that code; it never reads or stores the
   IP address.

`/usage` adds summaries of the whole window, one dimension at a time and never
crossed with each other: `countries`, `speed`, `searchMatches`, `lookups`,
`searchTopHits` and `feedbackTerms` (the top 50 terms each). They leave out
SSTIM's own clients (`sstim-*`); `byDay` still lists every call. Records
written under ADR 0069 (`v1`) are still read, without the new fields.

## Still never stored

IP addresses, `User-Agent` strings, search text and other tool arguments,
results beyond the fields above, JSON-RPC ids and session identifiers. A
search response repeats its query;
[`verification/usage.check.mjs`](../../services/sstim-mcp-remote/verification/usage.check.mjs)
fails if any of it reaches the store, or if a mistyped or foreign identifier
does.

## Consequences

- For ChatGPT and Claude the country is that of the provider's servers, not of
  the person. Only direct clients (Claude Code, Cursor, scripts) show where
  users are. `/usage` says so.
- Publishing the summaries one dimension at a time keeps them from revealing
  what one person in a small country looked up.
- The [privacy notice](../ecosystem/SSTIM_MCP_PRIVACY.md) lists the new fields
  from 29 November 2026. None of them is personal data, so the plugin
  submissions' statement that no personal data is collected still holds.

## Deferred: search text

The search phrase would show interests best, and is the field most likely to
carry personal or health information. If it is ever wanted, the proposal is:
only searches that matched nothing, normalised and capped in length, kept 90
days, never published on `/usage`, with the privacy notice saying so, and only
after Anthropic's review of the Claude plugin ends.

## Alternatives considered

- **City or region.** Netlify's geolocation offers them, but at these volumes a
  city can point at a person. The country is enough.
- **Exact response times.** Bands answer how well the endpoint works and keep
  keys short.
