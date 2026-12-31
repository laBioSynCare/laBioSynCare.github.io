# Weekly adoption snapshot

**Status:** v1, runs weekly (see [Scheduling](#scheduling)). Maintainer: Renato Fabbri.

[`scripts/adoption-snapshot.mjs`](../../scripts/adoption-snapshot.mjs) writes
one small JSON report of the public signals that SSTIM and SSTIM Workbench are
being found and used, for the last complete UTC week beside the week before. It
only reads what already exists: it adds no tracking, reads no credential and
writes to no database. [`adoption-snapshot.sample.json`](adoption-snapshot.sample.json)
is a real run for 2026-W49.

[USAGE_SIGNALS.md](USAGE_SIGNALS.md) keeps the dated, narrative readings; this
report is the repeatable weekly measurement behind them.
[ADOPTION.md](ADOPTION.md) §1 defines what counts as adoption.

## Run it

```bash
make adoption-snapshot                          # print the report
make adoption-snapshot OUT=$HOME/sstim-adoption # write adoption-<ISO week>.json there
node scripts/adoption-snapshot.mjs --refresh    # ignore this week's cache
```

Run it any day after the week ends. Each series states `data_through`, and a
week a source has not finished is marked partial, never counted short.

A run makes about 28 requests, each URL once. Answers are cached per ISO week
in `node_modules/.cache/sstim-adoption-snapshot/<week>/`, so a second run in
the same week makes none. Only definitive answers (200 and 404) are cached: a
rate limit or an outage is asked again next time. One unavailable source never
fails the report; it shows up as `null` with its error, and in the summary the
script prints to stderr.

With `OUT`, running totals (Zenodo, citations, Community Group participants)
also get `change_since_previous_report` against the newest earlier report in
that folder. That change is not aligned to week boundaries; the report says when
the previous reading was taken.

## What it reports

**Window.** The last complete ISO week, Monday 00:00 to Sunday 24:00 UTC, and
the week before it.

**Subjects**, read from the repository, never assumed to share an identifier:

| Subject | Identifier | Read from |
|---|---|---|
| SSTIM, the vocabulary | `https://w3id.org/sstim#`, concept DOI | `src/ui/entrance/releaseMetadata.js` |
| Python client | `sstim` on PyPI | `packages/sstim/pyproject.toml` |
| JavaScript client | `@sstim/core` on npm | `packages/sstim-js/package.json` |
| Stdio MCP server | `@sstim/mcp` on npm; `io.github.w3c-cg/sstim` in the MCP Registry | `packages/sstim-mcp/` |
| Hosted MCP endpoint | `io.github.w3c-cg/sstim-reference`; no package | `services/sstim-mcp-remote/server.json` |
| SSTIM Workbench | the Pages site and repository; no package | `codemeta.json` |

One Zenodo deposit (the concept DOI) holds both the vocabulary and the
Workbench, so its counts are labelled `vocabulary_and_workbench`.

**Three kinds of evidence, kept apart:**

1. **Discovery: being found.** `discovery.listings` gives each listing's
   status: the package registries, both MCP Registry entries, the MCP
   directories, the vocabulary registries and Zenodo. `discovery.downloads`
   gives npm, PyPI (via pypistats.org) and jsDelivr counts, each on its own.
   Downloads count installs, CI runs, mirrors and repeats; they are not users.
2. **Use: being called.** `use.hosted_mcp` splits the hosted endpoint's own
   aggregate counts (ADR 0069 to 0071) into probable people and automated
   clients, and each into listing calls (`initialize`, `tools/list` and the
   like) and tool calls (term lookups, searches, feedback links, release
   listings, failures). SSTIM's own checks (`sstim-*`) are left out and counted
   separately. The locally installed stdio server, the clients, the Workbench
   and IRI resolution have no aggregate, so each is `null` with its reason.
3. **Independent adoption: outsiders building on SSTIM.** A curated ledger of
   verified outside evidence, issues and pull requests opened by outside
   accounts, citations of the concept DOI (OpenAlex, DataCite), package
   dependents (deps.dev) and Community Group participants. Each item says what
   it is: an open issue, an accepted directory pull request and a citation are
   different outcomes, and none of the current entries is adoption in full
   (ADOPTION.md §1).

**Reading rules,** repeated in every report:

- `null` means unmeasured or unavailable, with a reason or error beside it. It
  never means zero (CLAUDE.md §3.6).
- A week a source did not cover in full has `value: null`, with `days_covered`
  and `partial_value`. The hosted endpoint started counting on 2026-11-29, so
  its 2026-W48 is partial.
- No figure is summed across sources, and none is a count of users.

**Known automation.** Where the data already separates it, it is excluded: the
hosted endpoint's own checks. Where it does not, it is reported beside the
count, never subtracted: downloads on publish days (npm and PyPI), and the
`ttm/music` CI runs that install `sstim` from PyPI. Builds of the hosted
adapter install `@sstim/mcp` and cannot be measured, which the report says.

## What it cannot see

BioPortal (answers 403 to scripts) and FAIRsharing (answers 200 for missing
records) listings; the ChatGPT and Anthropic plugin directories (signed-in
portals only); visits to the Pages sites and w3id.org resolutions (no readable
logs); anything users do in the Workbench; anything the local MCP server or the
clients do. GitHub repository traffic is archived separately and privately
(`make traffic-snapshot`) and is not in this report.

## Privacy

The report holds counts, public listing states and public links. No IP address,
account name, user identifier, prompt, search text, protocol payload or raw log.
GitHub answers are reduced before they are cached, so account names do not
reach the cache either. Only class totals of the hosted endpoint's counts are
kept, and automated client names are counted, never listed.

## Keeping it current

[`adoption-sources.json`](adoption-sources.json) holds what no metadata file
does: directory listings, vocabulary registry checks, known first-party
automation and the outside-evidence ledger. To add evidence, verify the link
first, then record its `kind` (`integration`, `reproducible_example`,
`contribution`, `citation`, `used_as_material` or `catalog_import`), its
`party` (`outside` or `first_party`), its `outcome` in words, and whether it
`meets_adoption_definition`. A submission of our own belongs in
`directory_listings`, not in the ledger. An outside project's own code, pages
or data that use SSTIM belong in the ledger even when we proposed the change;
the `outcome` then says who proposed it and who accepted it.

## Scheduling

Every Tuesday at 07:23 UTC, the private `laBioSynCare/sstim-traffic`
repository, which already keeps the GitHub traffic snapshots, runs
`.github/workflows/adoption.yml` and keeps each report as
`adoption/adoption-<ISO week>.json`. Tuesday rather than Monday gives Sunday's
counts a day to settle; a week a source has not finished is marked partial
anyway.

The workflow runs this script from `w3c-cg/sstim` main, so it always reads the
current ledger and package metadata. That job can only read, sees no secret and
no traffic data, and hands the report to a second job, which commits it without
running any code from this repository. Run it on demand with
`gh workflow run adoption.yml -R laBioSynCare/sstim-traffic`.
