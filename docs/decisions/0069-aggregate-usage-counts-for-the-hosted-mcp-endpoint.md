# ADR 0069: Aggregate usage counts for the hosted MCP endpoint

**Status:** Accepted · 2026-11-29 · proposed and approved by the maintainer in
session on 2026-11-29 ("we can add to the hosted endpoint to log the usage").
Changes what [`services/sstim-mcp-remote`](../../services/sstim-mcp-remote/README.md)
stores, not what it exposes. Extended the same day by
[ADR 0070](0070-usage-counts-record-terms-matches-speed-and-country.md), which
adds term, match, speed and country fields.

## Context

The hosted endpoint `https://sstim-mcp.netlify.app/mcp` serves the published
ChatGPT plugin and the Claude plugin waiting for Anthropic's review. Nothing
showed whether anyone used it. The function logged nothing of its own, and
Netlify keeps one line per call ("Duration … Memory …") for about a day, with
no client or tool, readable only by the site's owner. Registry download counts
are mostly machines ([USAGE_SIGNALS.md](../ecosystem/USAGE_SIGNALS.md)). So
whether the plugin directories bring anyone to SSTIM could not be known.

## Decision

1. Every JSON-RPC request to `/mcp` is counted, once its response exists, as one
   record of five fields: the UTC day; the method (`initialize`, `tools-list`,
   `tools-call` or `other`); the tool (one of the four, `unknown`, or `-` for
   other methods); the outcome (`ok` or `error`); and the client. Notifications
   are not counted.
2. The client is the name the software gives itself: `clientInfo.name` on
   `initialize`, otherwise the first word of the `User-Agent` header, reduced to
   lower case `[a-z0-9.-]` and at most 40 characters. It names software, not
   people. SSTIM's own checks call themselves `sstim-*`.
3. Records live in the site's Netlify Blobs store `sstim-mcp-usage`, one tiny
   blob per request whose key is the record:
   `v1/<day>/<method>/<tool>/<outcome>/<client>/<random id>`. Distinct keys mean
   concurrent requests never overwrite each other's counts. No token or secret
   is configured: the functions reach the store through the platform.
4. `GET https://sstim-mcp.netlify.app/usage?days=N` (1 to 90, default 30)
   publishes the daily aggregates with a statement of what is and is not stored.
   They are public because they say nothing about any person, and publishing
   them means nothing that collects them needs a Netlify account token.
5. Counting never changes a response. The write runs after it (Netlify's
   `waitUntil`), and a failing store is ignored.
6. The live smoke test runs daily as well as on its triggers, and checks
   `/usage` along with the four tools.

## What is never stored

IP addresses, `User-Agent` strings, tool arguments (search phrases,
identifiers), results, JSON-RPC ids and session identifiers.
[`verification/usage.check.mjs`](../../services/sstim-mcp-remote/verification/usage.check.mjs)
fails if a tool argument reaches the store.

## Consequences

- The endpoint is no longer free of storage. Its boundary is unchanged: four
  read-only tools, no credentials, no write path to canonical RDF, and no
  `sstim_submit_contribution`. The
  [privacy notice](../ecosystem/SSTIM_MCP_PRIVACY.md) says what is counted from
  29 November 2026.
- The counts include directory reviewers and scanners as well as SSTIM's own
  checks. They measure calls, not people. Unique users cannot be counted
  without identifying someone, so they are not.
- Records accumulate at one small blob per request. At the volumes expected
  this needs nothing; if it ever does, older days can be folded into one
  aggregate blob per day without changing `/usage`.

## Alternatives considered

- **Structured log lines.** Netlify keeps function logs for about a day and
  only the site owner reads them; collecting them would put a Netlify token with
  full account access into CI.
- **One counter object per day.** Concurrent requests would race on read,
  modify and write. Conditional writes could retry, but distinct keys avoid the
  race altogether.
- **Counting IP addresses, or hashes of them.** That would count users, and
  would make the endpoint process personal data for a statistic.
- **Third-party analytics, or Netlify Analytics.** A third party for a few
  counts, or a paid feature that sees page views rather than MCP calls.
