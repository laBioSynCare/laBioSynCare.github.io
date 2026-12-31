# SSTIM packages

Three packages are published from this directory. Each folder's README is that
package's documentation, and each registry shows the copy that was current when
the version it serves was published.

| Folder | Published as | What it is |
|---|---|---|
| [`sstim/`](sstim/) | [`sstim`](https://pypi.org/project/sstim/) on PyPI | Python client and `sstim` command: profile resolution, complete SHACL validation (SHACL-SPARQL included), containment and namespace checks, term search and explanation, stimulus and session builders |
| [`sstim-js/`](sstim-js/) | [`@sstim/core`](https://www.npmjs.com/package/@sstim/core) on npm | The same API in JavaScript. Full-profile results are `PARTIAL`, because `rdf-validate-shacl` cannot evaluate `sh:sparql` |
| [`sstim-mcp/`](sstim-mcp/) | [`@sstim/mcp`](https://www.npmjs.com/package/@sstim/mcp) on npm, and `io.github.w3c-cg/sstim` in the [official MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.w3c-cg/sstim) | Stdio MCP server: six read-only tools (four knowledge tools, validation and release comparison) and four proposal tools, whose public submission stays off unless the operator enables it |

Both npm packages ship TypeScript declarations and a small offline test to check
the installed package with example data. Run `npm test` from the package directory.

[`fixtures/`](fixtures/) holds what the clients are tested against, and is not
published: golden session and stimulus files, the expected search rankings and
`--json` output, and a miniature Concept Reference API that
[`make_api_fixture.py`](fixtures/make_api_fixture.py) writes. The Python client
writes the golden files and the JavaScript client and MCP server match them,
which is what proves the three agree. Two things outside this directory are built on
`@sstim/mcp` and released on their own: the hosted endpoint in
[`services/sstim-mcp-remote/`](../services/sstim-mcp-remote/) and the agent
plugins in [`plugins/`](../plugins/README.md). Every channel through which the
MCP server reaches users, with its current state, is listed in
[`MCP_DISTRIBUTION.md`](../docs/ecosystem/MCP_DISTRIBUTION.md).

## Versions

A package version is independent of the SSTIM release. The clients resolve the
release at run time, the latest one or the one you pin, so a new SSTIM release
needs no package release. Republish when code changes, or when a README the
registries show should catch up.

`@sstim/core` 0.3.2 and `@sstim/mcp` 0.4.2 were staged from `f23c19e` and
published on 4 December 2026, each with a provenance attestation; the 0.3.1
and 0.4.1 stages from `22aaf074` were superseded and never published. The
official MCP Registry entry `io.github.w3c-cg/sstim` was republished at 0.4.2
on 2026-12-12 (23:17 UTC), after a check found it still at 0.4.0. The table
records verified registry publications.

| Package | Version | Published (UTC) | What changed |
|---|---|---|---|
| `sstim` | 0.1.0 | 2026-09-18 | First release |
| `sstim` | 0.2.0 | 2026-09-28 | Session builder ([ADR 0058](../docs/decisions/0058-session-builder-in-the-clients.md)) |
| `sstim` | 0.2.1 | 2026-11-27 | The session builder accepts the `ear-one` placement; README written for SSTIM 0.21.0 |
| `sstim` | 0.3.0 | 2026-12-01 | `search` and `explain` (with `--json`), the `Stimulus` builder, `sstim about`. The first through trusted publishing, with attestations |
| `sstim` | 0.4.0 | 2026-12-02 | `validate --context`, `--shapes` and `--implementation-iri` for an implementation identity candidate ([guide](../docs/ecosystem/IMPLEMENTATION_CANDIDATE_CHECK.md)); a source archive without the repository-bound tests |
| `sstim` | 0.5.0 | 2026-12-03 | `sstim example` for a validated starter graph, plus new use cases, discovery metadata and Workbench guide links |
| `sstim` | 0.5.1 | 2026-12-04 | README starts with term lookup and counting links, and displays the BioSynCare supporter badge |
| `@sstim/core` | 0.1.0 | 2026-09-18 | First release |
| `@sstim/core` | 0.1.1 | 2026-09-18 | The installed `sstim` command ran nothing, because npm installs a bin as a symlink (`780fcda`) |
| `@sstim/core` | 0.2.0 | 2026-09-28 | Session builder, also importable alone as `@sstim/core/session` |
| `@sstim/core` | 0.2.1 | 2026-11-27 | As `sstim` 0.2.1 |
| `@sstim/core` | 0.3.0 | 2026-12-01 | As `sstim` 0.3.0, and `parseTurtle`. The first with provenance: staged by its workflow, approved by the maintainer |
| `@sstim/core` | 0.3.2 | 2026-12-04 | TypeScript declarations, an offline package check and revised discovery metadata, staged from `f23c19e` |
| `@sstim/mcp` | 0.0.0-stage | 2026-10-10 | A placeholder that created the package name ("Temporary package placeholder for staged publishing"); not a release. Deprecated on 2026-11-30 with a message pointing to `@sstim/mcp@latest` |
| `@sstim/mcp` | 0.2.0 | 2026-10-10 | First release, and the first MCP Registry entry |
| `@sstim/mcp` | 0.3.0 | 2026-10-11 | The four proposal tools |
| `@sstim/mcp` | 0.3.1 | 2026-11-27 | README only: it names the hosted endpoint and SSTIM 0.21.0 |
| `@sstim/mcp` | 0.3.2 | 2026-11-29 | Under the 2026-07-28 protocol, `tools/list` carries the required `ttlMs` and `cacheScope`; Glama's Inspector rejected the tool list without them |
| `@sstim/mcp` | 0.3.3 | 2026-11-30 | The 2025 path's `tools/list` carries the cache hints too: `mcp-proxy`, which Glama runs, relays a 2025 reply to 2026 clients |
| `@sstim/mcp` | 0.4.0 | 2026-12-01 | `sstim_validate` and `sstim_compare_releases` (stdio only, ten tools), `--about` and `--version`. The first with provenance, as `@sstim/core` 0.3.0 |
| `@sstim/mcp` | 0.4.2 | 2026-12-04 | As `@sstim/core` 0.3.2, plus client guides. The MCP Registry entry followed on 2026-12-12 |

Dates are the registries' own upload times. The publications are recorded in
more detail in [`ADOPTION.md`](../docs/ecosystem/ADOPTION.md) §3 C for the
clients and in [`MCP_DISTRIBUTION.md`](../docs/ecosystem/MCP_DISTRIBUTION.md)
for the MCP server.

## Check what is published

Equal version numbers prove nothing about contents, so check three things:

- **Versions.** PyPI:
  `curl -s -H 'Accept: application/vnd.pypi.simple.v1+json' https://pypi.org/simple/sstim/`.
  The JSON simple index is current within minutes of an upload; PyPI's JSON
  API and pip's HTML view have lagged by hours. npm:
  `npm view @sstim/core dist-tags time`, and the same for `@sstim/mcp`. MCP
  Registry: the search link in the table above, whose `isLatest` field names
  the current entry.
- **Contents.** `npm pack @sstim/mcp@<version>` or
  `pip download sstim==<version> --no-deps` into an empty directory, unpack,
  and `diff -r` against the folder here.
- **Behaviour.** Install into an empty directory outside this checkout, where
  `npx` cannot resolve the local package instead, and validate the starter
  files: `sstim validate examples/01-stimulus-core.ttl --profile core`, and
  `02-stimulus-core-plus.ttl` with `--profile core-plus`. For the MCP server,
  list its tools and call `sstim_list_releases`.

## Release

Publishing needs registry credentials and is always a deliberate maintainer
step: no workflow publishes on push.

1. **Test.** `make sstim-package` inside `nix develop`, and
   `npx vitest run packages/sstim-js packages/sstim-mcp`.
2. **Bump the version.** Python: `packages/sstim/pyproject.toml` and
   `__version__` in `packages/sstim/src/sstim/__init__.py`. JavaScript:
   `packages/sstim-js/package.json`. MCP: `package.json` and both `version`
   fields in `server.json`. The stdio executable reads its version from
   `package.json`. Update the documented `@sstim/mcp` pins after the new
   version is available for users to install. Find them all with
   `git grep -nE '@sstim/(mcp|core)@[0-9]+\.' -- ':!CHANGELOG.md'`, and leave the
   dated records (this table, `ADOPTION.md`, `MCP_DISTRIBUTION.md`) as they are.
   `make truth-audit` compares the versions a reader would copy with the last row
   of the table above, so it fails until the guides follow a new row.
3. **Build and dry-run.** `make sstim-package-build` writes `dist/python/`;
   check it with `twine check dist/python/*`. In each npm folder, run
   `npm publish --dry-run` and read every warning: npm 11.21 silently drops a
   bin declared as `./server.mjs`, and only the dry run shows it.
4. **Commit and push to both remotes** with `make push`. Wait for the public
   guides linked in the package metadata to deploy before publishing.
5. **Publish through the workflows.** One workflow per package
   releases from `w3c-cg/sstim` main through trusted publishing, with
   provenance, after running that package's tests and refusing a version the
   registry already has:
   [`publish-pypi.yml`](../.github/workflows/publish-pypi.yml) (built in the
   flake's shell, as `make sstim-package-build` builds locally),
   [`publish-core-npm.yml`](../.github/workflows/publish-core-npm.yml) and
   [`publish-mcp-npm.yml`](../.github/workflows/publish-mcp-npm.yml). Start
   one with `gh workflow run <file> -R w3c-cg/sstim --ref main`. Each registry
   trusts its workflow through a publisher entry the maintainer added on
   2026-11-30: on pypi.org the `sstim` project's (owner `w3c-cg`, repository
   `sstim`, workflow `publish-pypi.yml`, environment `pypi`), on npmjs.com each
   package's (GitHub Actions, `w3c-cg`, `sstim`, the workflow's file name).
   PyPI publishes directly. The npm entries allow `npm stage publish` and not
   `npm publish`, npm's default for an entry created after 2026-09-03: a plain
   publish was refused with "403 OIDC permission denied for this action". So
   the npm workflows stage the version, and the run's summary gives the
   command that publishes it, `npm stage approve <id>`, which asks for the
   maintainer's 2FA code (`npm stage list <package>` finds the id too). The
   entries cannot be read with a token (`npm trust` needs an account with 2FA
   and refuses bypass tokens), so this was learnt from the refusal. `sstim`
   0.3.0, `@sstim/core` 0.3.0 and `@sstim/mcp` 0.4.0, on 2026-12-01, were the
   first releases through the workflows; every earlier one was uploaded from a
   maintainer's machine with a token and carries no provenance.
6. **Publish the stdio MCP Registry entry.** Once npm serves the version (for a staged
   one, after the approval), run
   `gh workflow run publish-mcp-registry.yml -R w3c-cg/sstim --ref main`: the
   registry checks npm for the package and its `mcpName`. The separately
   versioned hosted adapter has its own update process in the
   [README](../services/sstim-mcp-remote/README.md#update-to-a-new-sstimmcp-release)
   and must keep the public plugin review contract.
7. **Verify and record.** Run the three checks above against fresh installs,
   then record the publication in `ADOPTION.md` §3 C or `MCP_DISTRIBUTION.md`.
   npm answers "being processed" for about a minute after a publish; wait
   rather than publish again.
