# ADR 0071: The usage read-out separates probable people from automated clients

**Status:** Accepted · 2026-11-30 · asked for by the maintainer in session on
2026-11-30 ("both!": name `server/discover`, and show probable people apart
from crawlers). Extends
[ADR 0070](0070-usage-counts-record-terms-matches-speed-and-country.md).

## Context

Within a day of the hosted endpoint's registry entry (2026-11-29), about 150
automated clients (directory crawlers, indexers, health checks) made over a
thousand calls; one prober alone made more than 200 in a day. The window
summaries of ADR 0070 cover every outside client, so the few calls from
software people use were lost among them. Several clients, ChatGPT's among
them, sent a request that was counted only as `other`.

## Decision

1. `server/discover`, the opening request of the 2026-07-28 protocol, is named
   (`server-discover`). The hosted endpoint answers it with "Method not found",
   which tells a client to fall back to the 2025 handshake.
2. Each call is classed by its client name: ours (`sstim-*`); people, meaning
   software people use interactively (ChatGPT's `openai-mcp`, Claude's
   `claude-ai` and `claude-user`, `claude-code`, Cursor, VS Code, GitHub
   Copilot, Windsurf, Zed, Codex, Gemini CLI, Continue, Cline, Goose, LibreChat,
   LM Studio, `mcp-remote`); or automated, meaning everything else. The list
   lives in `services/sstim-mcp-remote/src/usage.mjs` and grows when `byDay`
   shows a new assistant.
3. `/usage` adds `probablePeople`: which of those clients called, totals by
   method, calls per day, search-match bands and the terms looked up, all over
   the window. It is never crossed with country, nor with day and term
   together.

## Consequences

- The class is a heuristic. It misses software it does not name, so it
  undercounts; a bot can borrow a listed name; and it cannot tell a person from
  an automated run of the same software. It still separates ChatGPT and Claude
  sessions from crawler traffic, which is the question that mattered.
- Records are unchanged: the class is computed when `/usage` is read, so a
  better list re-classifies the past.
- `other` counts from before 2026-11-30 cannot be split after the fact.
