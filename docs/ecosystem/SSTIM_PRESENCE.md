# Where SSTIM appears

**Status:** listing; a first full sweep and a second, deeper one, both on
2026-12-12 (UTC). Rows read again since carry their own date, the latest
2026-12-31. Maintainer: Renato Fabbri.

This file lists every known place where SSTIM, the vocabulary and the tools
built for it, is published, listed, used or mentioned, with the date each was
last checked. [WORKBENCH_PRESENCE.md](WORKBENCH_PRESENCE.md) does the same for
SSTIM Workbench, the reference application. BioSynCare and the `music` package
keep their own listings in their own repositories.

It is the index across records that each own one slice, plus the places none
of them held. A row links the record that owns its detail:
[REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md) for registry
submissions, [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) for
outside records that point at SSTIM,
[MCP_DISTRIBUTION.md](MCP_DISTRIBUTION.md) for the MCP channels and
[USAGE_SIGNALS.md](USAGE_SIGNALS.md) for usage readings. Being listed here says
nothing about adoption, which [ADOPTION.md](ADOPTION.md) §1 defines: none of
the outside places below is adoption in full. In one, `web-audio-api` (§3), the
project's maintainer accepted SSTIM identifiers into its own code and pages.

**"Every known place" means everything the instruments in §8 could see on the
date given.** Several surfaces refuse scripts or need an account; §7 names
them, and a surface no instrument can read is never evidence of absence
(CLAUDE.md §3.6). Private repositories, drafts, unsent messages and
correspondence are left out, and no person is named.

| Kind | Meaning |
|---|---|
| Published | The project puts SSTIM there |
| Listed | A registry, catalog or directory holds an entry, whoever made it |
| Used | Someone's code, data or study uses SSTIM |
| Mentioned | Prose that names SSTIM |
| Pending | Submitted and not yet decided |

---

## 1. Published by the project

### 1.1 Identifiers

| Place | What | Checked | Record |
|---|---|---|---|
| [`w3id.org/sstim`](https://w3id.org/sstim) | The namespace. A browser lands on the namespace page, an RDF client gets the latest release | 2026-12-12, 200 | [w3id rules](w3id/sstim/README.md) |
| `w3id.org/sstim/vocab`, `/shapes`, `/exposure`, `/ecosystem`, `/framework/bsc/` and the record families | The other registered routes | 2026-12-12, `vocab` and `exposure` 200; the rest by `make w3id-routes` | [w3id rules](w3id/sstim/README.md) |

### 1.2 Sites and documents

| Place | What | Checked | Record |
|---|---|---|---|
| `w3c-cg.github.io/sstim/ontology/`, for example its [manifest](https://w3c-cg.github.io/sstim/ontology/manifest.json) | Canonical release artifacts, served for the w3id routes. The folder itself has no page | 2026-12-23, 200 for the manifest | [ontology README](../../static/ontology/README.md) |
| [Reference documentation](https://w3c-cg.github.io/sstim/ontology/docs/) and [vocabulary documentation](https://w3c-cg.github.io/sstim/ontology/docs/vocab/) | Generated HTML for the Full profile and the SKOS vocabulary | 2026-12-12, 200 and 200 | [ADR 0023](../decisions/0023-ontology-docs-publication-path.md) |
| [Concept Reference API](https://w3c-cg.github.io/sstim/api/v1/index.json) | Frozen, static JSON that the hosted MCP endpoint reads | 2026-12-12, 200 | [hosted adapter](../../services/sstim-mcp-remote/README.md) |
| [`llms.txt`](https://w3c-cg.github.io/sstim/llms.txt) | A plain-text map of the site for language models | 2026-12-12, 200 | |
| [Community Group report draft](https://w3c-cg.github.io/sstim/reports/vocabulary/) | *SSTIM: Sensory Stimulation Vocabulary and Ontology* | 2026-12-12, 200 | [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §2.7 |
| [labiosyncare.github.io](https://labiosyncare.github.io/) | The legacy origin, kept byte-identical for rollback and for four frozen manifests that hold its paths | 2026-12-12, 200 | [W3C migration](W3C_REPOSITORY_MIGRATION.md) |

### 1.3 Source, releases and packages

| Place | What | Checked | Record |
|---|---|---|---|
| [github.com/w3c-cg/sstim](https://github.com/w3c-cg/sstim) | Source, issues and releases. 3 stars, 1 watcher, and 1 fork, made 2026-10-03 with no commits of its own | 2026-12-12, GitHub API | [USAGE_SIGNALS.md](USAGE_SIGNALS.md) |
| [GitHub releases](https://github.com/w3c-cg/sstim/releases) | One per release since 0.19.0; v0.22.0 is the latest, of 2026-12-24 | 2026-12-24, `gh release list` | [CURRENT_STATE.md](../ontology/CURRENT_STATE.md) |
| [github.com/laBioSynCare/laBioSynCare.github.io](https://github.com/laBioSynCare/laBioSynCare.github.io) | The legacy origin repository, kept identical by `make push`. 7 stars. Its description, changed 2026-12-13, names it the legacy origin and points to `w3c-cg/sstim` | 2026-12-12, GitHub API | CLAUDE.md §3.7 |
| [PyPI `sstim`](https://pypi.org/project/sstim/) | The Python client; 0.5.1, of 2026-12-04 | 2026-12-12, PyPI JSON | [packages](../../packages/README.md) |
| [npm `@sstim/core`](https://www.npmjs.com/package/@sstim/core) | The JavaScript client; 0.3.2, of 2026-12-04 | 2026-12-12, npm registry | [packages](../../packages/README.md) |
| [npm `@sstim/mcp`](https://www.npmjs.com/package/@sstim/mcp) | The stdio MCP server; 0.4.2, of 2026-12-04 | 2026-12-12, npm registry | [MCP_DISTRIBUTION.md](MCP_DISTRIBUTION.md) |

### 1.4 MCP servers and AI assistants

| Place | What | Checked | Record |
|---|---|---|---|
| [Official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.w3c-cg/sstim), `io.github.w3c-cg/sstim` | The stdio server; 0.4.2, published 2026-12-12 at 23:17 UTC after this sweep found the entry still at 0.4.0 | 2026-12-12, registry API | [MCP_DISTRIBUTION.md](MCP_DISTRIBUTION.md) |
| Official MCP Registry, `io.github.w3c-cg/sstim-reference` | The hosted endpoint; 0.4.0, published 2026-12-17 | 2026-12-23, registry API | [MCP_DISTRIBUTION.md](MCP_DISTRIBUTION.md) |
| [`sstim-mcp.netlify.app/mcp`](https://sstim-mcp.netlify.app/mcp) | The hosted endpoint, which reports 0.4.0; aggregate use at [`/usage`](https://sstim-mcp.netlify.app/usage) | 2026-12-23, MCP `initialize` | [hosted adapter](../../services/sstim-mcp-remote/README.md) |
| [ChatGPT plugin directory](https://chatgpt.com/plugins/plugin_asdk_app_6afcd533a15c8191a4992d9bed069be6), SSTIM Reference | The hosted endpoint plus a skill; 0.2.3 public | 2026-12-12, the page's public data | [OPENAI_PLUGIN_SUBMISSION.md](OPENAI_PLUGIN_SUBMISSION.md) |
| Claude directory, SSTIM Reference | The hosted endpoint plus a skill, for Claude Code, Cowork and the Claude apps; 0.3.1 published 2026-12-17. No public page yet: `claude.com/plugins/sstim-reference` redirects to `claude.com/marketplace/plugins/sstim-reference`, which answers 404 while a listed plugin's page answers 200. Every plugin that site serves is in Anthropic's [official marketplace file](https://github.com/anthropics/claude-plugins-official), which also holds outside plugins pinned to a commit; SSTIM Reference is not in it yet (316 plugins, last changed 2026-12-15) | 2026-12-17, Anthropic portal; 2026-12-23, public pages and the marketplace file by script | [ANTHROPIC_PLUGIN_SUBMISSION.md](ANTHROPIC_PLUGIN_SUBMISSION.md) |
| This repository's Claude Code marketplace | Both Claude plugins, hosted or stdio | 2026-12-12 | [plugins](../../plugins/README.md) |
| VS Code and GitHub Copilot agent plugin | Installed from this repository, and listed in Awesome Copilot (§2.5) | 2026-12-12 | [plugins](../../plugins/README.md) |

### 1.5 W3C

| Place | What | Checked | Record |
|---|---|---|---|
| [W3C Sensory Stimulation Vocabulary Community Group](https://www.w3.org/community/sstim/) | The group's page, which lists the report; also [its W3C groups page](https://www.w3.org/groups/cg/sstim/) and [activity feed](https://www.w3.org/groups/cg/sstim/activity/). 4 participants, the chair included | 2026-12-12, 200; participants by the W3C API | [W3C CG proposal](W3C_COMMUNITY_GROUP_PROPOSAL.md) |
| [W3C community reports index](https://www.w3.org/community/reports/) | Lists the group and its report | 2026-12-12, 200 | [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §2.7 |
| [`public-sstim` archive](https://lists.w3.org/Archives/Public/public-sstim/) | The group's mailing list; its messages are automatic notices of group posts and reports | 2026-12-12, 200 | [USAGE_SIGNALS.md](USAGE_SIGNALS.md) |
| Group blog: [call for participation](https://www.w3.org/community/sstim/2026/05/26/call-for-participation-in-sensory-stimulation-vocabulary-community-group/) (2026-05-26), [work update](https://www.w3.org/community/sstim/2026/08/22/sstim-community-group-work-update/) (2026-08-22), [vocabulary published](https://www.w3.org/community/sstim/2026/09/07/sstim-vocabulary-published/) (2026-09-07), [published protocols](https://www.w3.org/community/sstim/2026/10/21/sstim-0-20-0-published-protocols/) (2026-10-21), [any tool can be described](https://www.w3.org/community/sstim/2026/12/25/sstim-0-22-0-any-tool-can-be-described/) (2026-12-25) | Five posts | 2026-12-25, linked from the group page | |
| W3C's automatic notices of the group: [proposed](https://www.w3.org/community/blog/2026/05/25/proposed-group-sensory-stimulation-vocabulary-community-group/) (2026-05-25, also [sent to the Dataspaces group's list](https://lists.w3.org/Archives/Public/public-dataspaces/2026May/0006.html)), [created](https://lists.w3.org/Archives/Public/public-new-work/2026May/0008.html) and [launched](https://lists.w3.org/Archives/Public/public-council/2026May/0006.html) (2026-05-26) | Generated by W3C when the group was proposed and opened | 2026-12-12, 200 each | |

---

## 2. Registries, catalogs and archives that list it

### 2.1 Vocabulary and identifier registries

| Place | What | Checked | Record |
|---|---|---|---|
| [Wikidata `Q141325360`](https://www.wikidata.org/wiki/Q141325360) | The item for SSTIM, with every release since 0.2.0. Separately, 78 items carry 80 statements (`P2888`, `P1709`) whose values are SSTIM terms, two of them BSC framework terms | 2026-12-31, Wikidata API and query service | [WIKIDATA_CONTRIBUTION.md](../ontology/WIKIDATA_CONTRIBUTION.md) |
| [Bioregistry](https://bioregistry.io/sstim) | Four prefixes: `sstim`, `sstim.vocab`, `sstim.exposure`, `sstim.ecosystem`; `bioregistry.io/sstim:alpha` redirects to the term | 2026-12-12, registry API, 200 each | [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §3 |
| [Semantic Farm](https://semantic.farm/registry/sstim) | A front end to Bioregistry data, with a page per prefix | 2026-12-12, 200 | |
| [BioPortal](https://bioportal.bioontology.org/ontologies/SSTIM) | The ontology, 36 submissions since 0.6.0; the current one is 0.22.0 (submission 36). Its Released field shows the ontology's creation date until it is corrected | 2026-12-25, BioPortal API with the project's key; the web pages refuse scripts | [REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md) |
| [LOV](https://lov.linkeddata.es/dataset/vocabs/sstim) | Listed since 2026-09-28, with only versions 0.17.0 and 0.18.0; the three later ones were requested on 2026-12-13 and their files sent on 2026-12-14 (§9). Its publisher agent carries the group's URI since 2026-12-14. No other vocabulary in LOV declares a relation to it | 2026-12-14, LOV API | [REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md) |
| [BARTOC](https://bartoc.org/en/node/21154) | Node 21154; its extent describes 0.21.0 since 2026-12-13, its publisher is still the one before 0.19.0, and its download is the development file (§9) | 2026-12-13, BARTOC API | [REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md) |
| [FAIRsharing](https://fairsharing.org/FAIRsharing.660ff4) | Record 8494, with its own DOI, [10.25504/FAIRsharing.660ff4](https://doi.org/10.25504/FAIRsharing.660ff4); led by the Community Group as maintainer since 2026-12-13 | 2026-12-13, the signed-in editor (its API answers 401) | [REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md) |
| [DBpedia Databus](https://databus.dbpedia.org/knowledge-graph-catalog/sstim) and the [KG Catalog](https://kg-catalog.dbpedia.org/kg.html?id=sstim) | Seven versions, the latest of 2026-11-01 | 2026-12-12, Databus SPARQL | [REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md) |
| [prefix.cc](http://prefix.cc/sstim) | Maps `sstim` to `https://w3id.org/sstim#`. Readable over plain HTTP; its HTTPS certificate has expired (§7) | 2026-12-12, `sstim.file.json` | [REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md) |
| DBpedia Archivo | Listed by the records; unreadable at every try since 2026-12-12 (§7) | 2026-12-23 | [REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md) |
| [LOD Cloud](https://lod-cloud.net/dataset/sstim) | Dataset `sstim`, "Sensory Stimulation Ontology (SSTIM)", Life Sciences; submitted 2026-12-13 as [issue #151](https://github.com/lod-cloud/lod-cloud-site/issues/151), its [PR #152](https://github.com/lod-cloud/lod-cloud-site/pull/152) merged 2026-12-15 and the issue closed as completed 2026-12-18 | 2026-12-18, the dataset page answers 200 with that title (control `dbpedia` 200) | [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §3 |

### 2.2 Scholarly records

| Place | What | Checked | Record |
|---|---|---|---|
| [Zenodo](https://doi.org/10.5281/zenodo.21286974), concept DOI | 18 versions, 0.5.0 to 0.22.0. The record is in the `biosyncare` and `linkeddata` communities. 944 unique views and 171 unique downloads across all versions | 2026-12-25, Zenodo API | [USAGE_SIGNALS.md](USAGE_SIGNALS.md) |
| [DataCite](https://api.datacite.org/dois/10.5281/zenodo.21286974) | The DOI metadata, with related identifiers for the registries; no citations | 2026-12-12, DataCite API | [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §1 |
| [OpenAlex `W7167924725`](https://api.openalex.org/works/W7167924725) | The deposit, typed software; cited by none. The FAIRsharing record is a second work, `W7204096346` | 2026-12-12, OpenAlex API | [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §1 |
| [OpenAIRE Graph](https://api.openaire.eu/graph/v2/researchProducts?search=sstim) | Harvested from Zenodo, under both titles; some of the records are in the EOSC community | 2026-12-12, Graph API | |

### 2.3 Archives

| Place | What | Checked |
|---|---|---|
| [Software Heritage](https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/w3c-cg/sstim) | Both repositories archived, visited again on 2026-12-13 at this project's request (save requests 2755987 and 2755988, both full visits). The archived snapshot of `w3c-cg/sstim` holds every release tag, v0.2.0 to v0.21.0. The three packages are archived as origins of their own: PyPI `sstim` (visited 2026-12-04), npm `@sstim/core` (2026-12-02) and `@sstim/mcp` (2026-12-03). Zenodo's own deposits reached the archive for 6 of the 17 versions (0.8.0, 0.9.0, 0.10.0, 0.16.0, 0.17.0, 0.18.0), so a Zenodo record without an archive identifier is not missing source | 2026-12-12, Software Heritage API |
| [Internet Archive](https://web.archive.org/web/*/w3id.org/sstim*) | `w3id.org/sstim`: 223 captures of 97 URLs since 2026-08-01. `w3c-cg.github.io/sstim`: 538 of 307 since 2026-09-06. The legacy origin: 380 of 306. The group's W3C pages: 235 of 214 since 2026-06-14 | 2026-12-12, CDX API |

### 2.4 Package indexes and scanners

| Place | What | Checked |
|---|---|---|
| [Snyk](https://snyk.io/advisor/python/sstim) | Package pages for all three packages, made automatically | 2026-12-12, 200 |
| [piwheels](https://www.piwheels.org/project/sstim/) | Builds of `sstim` for Raspberry Pi, made automatically | 2026-12-12, 200 |
| [deps.dev](https://deps.dev/npm/%40sstim%2Fcore) | Indexes all three. The one dependent of `@sstim/core` is `@sstim/mcp`; nothing outside depends on any of them | 2026-12-12, deps.dev API |
| [ecosyste.ms](https://packages.ecosyste.ms/registries/pypi.org/packages/sstim) | Indexes all three; no dependent packages or repositories | 2026-12-12, ecosyste.ms API |
| [jsDelivr](https://www.jsdelivr.com/package/npm/@sstim/core) | Serves the npm packages and any GitHub ref; `@sstim/core` had 15 requests in the last month | 2026-12-12, jsDelivr API |
| Socket, libraries.io | Unreadable by script (§7) | 2026-12-12 |

### 2.5 MCP, agent and plugin directories

Most of these copied the official MCP Registry entries automatically, so they
follow the registry's versions. The weekly adoption snapshot checks every row
whose site answers 404 for a missing entry (Glama, AgentAtlas, plug.directory,
PublicMCPs and Awesome Copilot), and its ledger holds the others
([adoption-sources.json](adoption-sources.json)).

| Place | What | Who put it there | Checked |
|---|---|---|---|
| [Glama server](https://glama.ai/mcp/servers/w3c-cg/sstim) and [Glama connector](https://glama.ai/mcp/connectors/io.github.w3c-cg/sstim-reference) | The stdio server and the hosted endpoint | The maintainer, and Glama from the registry | 2026-12-12, 200 each |
| [AgentAtlas](https://agentatlas.dev/servers/io-github-w3c-cg-sstim/) and [its hosted entry](https://agentatlas.dev/servers/io-github-w3c-cg-sstim-reference/) | Both servers | Automatic, from the registry | 2026-12-12, 200 each |
| [mcptry](https://mcptry.com/servers/io.github.w3c-cg/sstim) and [its hosted entry](https://mcptry.com/servers/io.github.w3c-cg/sstim-reference) | Both servers | Automatic | 2026-12-12, page title; the site answers 200 for any path, so the status alone proves nothing |
| [plug.directory](https://plug.directory/servers/io.github.w3c-cg/sstim) and [its hosted entry](https://plug.directory/servers/io.github.w3c-cg/sstim-reference) | Both servers | Automatic | 2026-12-12, 200 each |
| [PublicMCPs](https://publicmcps.com/servers/sstim) and [its hosted entry](https://publicmcps.com/servers/sstim-reference) | Both servers | Automatic | 2026-12-12, 200 each |
| [mcpservers.org](https://mcpservers.org/servers/w3c-cg/sstim) | The hosted endpoint, as "SSTIM Reference (hosted)" | Unknown | 2026-12-12, web search results only; the page refuses scripts |
| [Claude Plugin Hub](https://www.claudepluginhub.com/plugins/w3c-cg-sstim-reference-plugins-claude-sstim-reference) and [its local entry](https://www.claudepluginhub.com/plugins/w3c-cg-sstim-sensory-reference-plugins-claude-code-sstim) | Both Claude plugins, indexed from `w3c-cg/sstim` at 0.3.1 and 0.2.0, the current versions. The earlier pages, made from the legacy repository, answer 410 | Automatic, then moved on our request of 2026-12-13 | 2026-12-23, 200 (control 404) |
| [Awesome Copilot](https://awesome-copilot.github.com/plugin/sstim-sensory-reference/) | The Copilot plugin, `sstim-sensory-reference` 0.2.1, pinned to commit `8d6bb89`. [Request #6908](https://github.com/github/awesome-copilot/issues/6908) approved, [catalog pull request #7005](https://github.com/github/awesome-copilot/pull/7005) merged 2026-12-10, and the update from 0.2.0, [#7118](https://github.com/github/awesome-copilot/pull/7118), merged 2026-12-14 | The maintainer | 2026-12-23, the page and the catalog's `external.json` |
| [The Gilde](https://github.com/bendyline/gilde) | `@sstim/mcp` 0.3.0, its only version, as a community toolset unreviewed by its maintainers (§9) | Automatic, from the registry | 2026-12-12, code search |

| [Context7](https://context7.com/w3c-cg/sstim) | The repository's documentation and public source API, scoped by `context7.json`, for coding agents | The maintainer, 2026-12-13 | 2026-12-13, its search API: `finalized`, 1,764 snippets, trust score 9, benchmark 91.8 |

### 2.6 Other catalogs

| Place | What | Checked |
|---|---|---|
| [Open Knowledge Graphs](https://openknowledgegraphs.com/resource/sstim/) | A catalog rebuilt daily from Wikidata. A review on 2026-11-16 ([issue #274](https://github.com/openknowledgegraphs/open-knowledge-graphs/issues/274)) kept SSTIM as one of six retained resources | 2026-12-12, GitHub API |
| [bio.tools](https://bio.tools/sstim) | `biotools:sstim`, added from the maintainer's account on 2026-12-14: SSTIM as ontology, web application, command-line tool, library and web API, under the EDAM topics Ontology and terminology and Neurobiology, with the operations Validation, Ontology visualisation, and Query and retrieval, the concept DOI, and credits to the Community Group, the maintainer and BioSynCare's support | 2026-12-14, bio.tools API; every link in the entry answered 200 except npm's pages, which refuse scripts (the npm registry answered 200) |
| [W3C community groups visualisation](https://mnot.github.io/w3c-community/) | An outside dataset of W3C community groups; its `data.json` names the repository | 2026-12-12, code search |

---

## 3. Used by others

None of these is adoption in full in the sense of ADOPTION.md §1. The first row
is the first case of its "identifiers in use". All are outside parties unless
marked first-party.

| Place | What | Since | Checked |
|---|---|---|---|
| [audiojs/web-audio-api#106](https://github.com/audiojs/web-audio-api/pull/106) | The library's example catalog and pages use SSTIM identifiers to tell [binaural](https://audio.js.org/web-audio-api/examples/binaural-beats/) from [monaural](https://audio.js.org/web-audio-api/examples/beating/) beats, and its site test checks them. Proposed by SSTIM's maintainer, merged by the project's ([USAGE_SIGNALS.md](USAGE_SIGNALS.md) §7) | 2026-12-31 | 2026-12-31, GitHub API and both live pages |
| [linked-data-python/corpus-study](https://github.com/linked-data-python/corpus-study) | A study of real RDFLib code ran SSTIM scripts against the released modules | before 2026-11-28 | 2026-12-12, code search |
| [Just-Denzel/MCPScan](https://github.com/Just-Denzel/MCPScan) | An MCP scanning project includes `@sstim/mcp` 0.3.0 in its control sample | before 2026-11-23 | 2026-12-12, code search |
| [yunusarda-sudo/mcp-benchmark](https://github.com/yunusarda-sudo/mcp-benchmark) | An MCP quality benchmark holds a copy of the hosted endpoint's registry entry | not dated | 2026-12-12, code search |
| [MaastrichtU-IDS/ontoexplorer#479](https://github.com/MaastrichtU-IDS/ontoexplorer/pull/479) | OntoExplorer's GitHub discovery harvested SSTIM's release tree, which filled its whole harvest budget, so it added a per-repository cap. No public OntoExplorer instance was found | 2026-11-30 | 2026-12-12, GitHub API |
| [dbpedia/kg-catalog#90](https://github.com/dbpedia/kg-catalog/issues/90) | The DBpedia KG Catalog's full download test fetched SSTIM successfully | 2026-10-23 | 2026-12-12, GitHub API |
| [yimeng2026/garden-templates#1](https://github.com/yimeng2026/garden-templates/pull/1) | A Zenodo publishing runbook cites a `w3c-cg/sstim` commit as evidence about Zenodo's user-agent blocking | 2026-12-11 | 2026-12-12, GitHub API |
| Hosted endpoint: ChatGPT's connector and Claude Code | From 2026-11-29 to 2026-12-12, ChatGPT's connector made 177 calls and Claude Code 5; between them, 18 were tool calls such as term lookups | 2026-11-29 | 2026-12-12, [`/usage`](https://sstim-mcp.netlify.app/usage) |
| Hosted endpoint: directory crawlers | About 60 directory and catalog crawlers name themselves in the endpoint's counts. A crawl is not a listing, and their names are not repeated here ([ADOPTION_SNAPSHOT.md](ADOPTION_SNAPSHOT.md), Privacy) | 2026-11-29 | 2026-12-12, `/usage` |
| [`music`](https://pypi.org/project/music/) (first-party) | An optional `[sstim]` extra writes SSTIM descriptions of its stimuli. Since music 2.3.1 (PyPI, 2026-12-13) it allows `sstim >= 0.2.0` with no upper bound, and a weekly workflow tests against SSTIM's newest release; 2.3.0 accepted only 0.2.x. Its CI accounts for most `sstim` downloads from PyPI | 2026-10-10 | 2026-12-13, PyPI metadata and `pyproject.toml` |
| [biosyncare.com](https://biosyncare.com/) (first-party) | The home page's structured data names BioSynCare's SSTIM implementation IRI | not dated | 2026-12-12, page source |

The SvelteKit analyser that studies the Workbench is in
[WORKBENCH_PRESENCE.md](WORKBENCH_PRESENCE.md).

---

## 4. Mentioned

### 4.1 By others

| Place | What | Date | Checked |
|---|---|---|---|
| [Semantic Farm and Bioregistry update](https://cthoyt.com/2026/11/07/semantic-farm-updates.html), DOI [10.59350/ma1kc-jpp30](https://doi.org/10.59350/ma1kc-jpp30) | A registry maintainer's post lists the Sensory Stimulation Ontology among the newly added prefixes | 2026-11-07 | 2026-12-12, 200 |
| [Bioregistry release notes](https://doi.org/10.5281/zenodo.22681298), version 0.14.5 | "Add prefix: sstim (#2056)" | 2026-09-09 | 2026-12-12, DataCite |
| [TheIdeaPlace/GHManage#40](https://github.com/TheIdeaPlace/GHManage/issues/40) | A bug report about a repository manager quotes the repository's description among W3C repositories it listed | 2026-10-17 | 2026-12-12, GitHub API |
| [BioSynCare on Trustpilot](https://www.trustpilot.com/review/biosyncare.com) | BioSynCare's company-written profile names the SSTIM ontology | not dated | 2026-12-12, web search results only; the page refuses scripts |

### 4.2 By the project, in other places

| Place | What | Date | State |
|---|---|---|---|
| [public-rqtf 2026Nov/0003](https://lists.w3.org/Archives/Public/public-rqtf/2026Nov/0003.html) | Whether a three-flashes-per-second bound is a fair machine-readable reading of WCAG 2.3.1 | 2026-11-12 | No reply in the November or December archive, 2026-12-12 |
| [hed-schemas#416](https://github.com/hed-standard/hed-schemas/issues/416), [hed-javascript#836](https://github.com/hed-standard/hed-javascript/issues/836), [hed-schemas#422](https://github.com/hed-standard/hed-schemas/issues/422) | Encoding questions and a validator bug report from building the HED profile; in #422 one comment names SSTIM | 2026-08-20 to 2026-09-04 | Closed |
| [dbpedia/archivo#58](https://github.com/dbpedia/archivo/issues/58) | Archivo had not crawled since February; a comment names SSTIM | 2026-08-18 | Open |
| Nine issues in research-tool repositories: [research-skills#144](https://github.com/neuromechanist/research-skills/issues/144), [claude-skills#100](https://github.com/catalystneuro/claude-skills/issues/100), [scientific-agent-skills#394](https://github.com/K-Dense-AI/scientific-agent-skills/issues/394), [amazing-psycoder-skills#1](https://github.com/soupandpsy/amazing-psycoder-skills/issues/1), [motionbids#10](https://github.com/JuliusWelzel/motionbids/issues/10), [SpikeLab#159](https://github.com/braingeneers/SpikeLab/issues/159), [lab.js#271](https://github.com/FelixHenninger/lab.js/issues/271), [jsPsych#3757](https://github.com/jspsych/jsPsych/issues/3757), [brain-researcher-agent-kit#18](https://github.com/brain-researcher/brain-researcher-agent-kit/issues/18) | Each proposes an optional example or a documentation fix about stimulus timing, measured exposure or provenance, and names SSTIM | 2026-12-07 to 2026-12-10 | All open, 2026-12-12 |
| [faroit/awesome-python-scientific-audio#93](https://github.com/faroit/awesome-python-scientific-audio/pull/93) | Adds `music` to a list and names its SSTIM support | 2026-11-10 | Open |
| [ttm/mass#2](https://github.com/ttm/mass/pull/2) and issues and pull requests in [ttm/music](https://github.com/ttm/music) | The maintainer's other repositories, about the SSTIM bridge | 2026-08-29 onward | Mixed |

Requests to registries, each of which names SSTIM, are recorded in
[REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md): at least 21
merged `perma-id/w3id.org` pull requests since
[#5964](https://github.com/perma-id/w3id.org/pull/5964) (2026-04-22),
[bioregistry#2054 to #2062](https://github.com/biopragmatics/bioregistry/pull/2056),
[ols4#1351](https://github.com/EBISPOT/ols4/pull/1351),
[lovportal#3](https://github.com/lovportal/project-management/issues/3),
[bartoc.org#319](https://github.com/gbv/bartoc.org/issues/319) and
[kg-catalog#46](https://github.com/dbpedia/kg-catalog/issues/46),
[#47](https://github.com/dbpedia/kg-catalog/pull/47) and
[#53](https://github.com/dbpedia/kg-catalog/pull/53). A ROR request that names
SSTIM is in [WORKBENCH_PRESENCE.md](WORKBENCH_PRESENCE.md).

---

## 5. Pending or declined

| Place | What | State, checked 2026-12-12 unless dated |
|---|---|---|
| [awesome-mcp-servers#21156](https://github.com/punkpeye/awesome-mcp-servers/pull/21156) | The stdio server | Open since 2026-11-29 |
| [awesome-remote-mcp-servers#6479](https://github.com/punkpeye/awesome-remote-mcp-servers/pull/6479) | The hosted endpoint | Open since 2026-11-29, its submission check passed |
| [LOV](https://lov.linkeddata.es/dataset/vocabs/sstim) | Add 0.19.0 to 0.21.0, and the group's URI for the publisher agent | Asked its curator by email, 2026-12-13. The URI was applied by 2026-12-14; the curator will record the three versions separately from the Turtle files sent that day. Still 0.17.0 and 0.18.0 on 2026-12-23 |
| [Claude Plugin Hub](https://www.claudepluginhub.com/plugins/w3c-cg-sstim-reference-plugins-claude-sstim-reference) | Index both Claude plugins from `w3c-cg/sstim` | Asked by email, 2026-12-13. Done when read on 2026-12-23 (§2.5) |
| [bartoc.org#428](https://github.com/gbv/bartoc.org/issues/428) | BARTOC's publisher, and a release file as its download | Closed as completed on 2026-12-14. The record itself is unread since: bartoc.org timed out on 2026-12-23, and so did gbv.de, its operator's site |
| [zazuko/rdf-vocabularies#260](https://github.com/zazuko/rdf-vocabularies/pull/260) | The `sstim:` prefix and the release's triples, for `prefix.zazuko.com` and the `@zazuko/prefixes` package | Open since 2026-12-13, read again 2026-12-23 |
| [txus/farfield#7](https://github.com/txus/farfield/pull/7) | An export of its sessions as SSTIM, using the `sstim` Python package as an optional extra. Use, if merged | Open since 2026-12-30 |
| [sylvchev/dataset-ssvep-exoskeleton#2](https://github.com/sylvchev/dataset-ssvep-exoskeleton/pull/2) | A Turtle file mapping the dataset's event codes to flicker frequencies. Data published by others, if merged | Open since 2026-12-30 |
| [biocontext-ai/registry#102](https://github.com/biocontext-ai/registry/pull/102) | An entry for the hosted endpoint. A listing, if merged | Open since 2026-12-30 |
| TIB Terminology Service | Index SSTIM from `https://w3id.org/sstim`, in its Miscellaneous collection | Suggested 2026-12-13 through its signed-in form; its metadata test could not run on TIB's side, so the suggestion went without a test report, and the decision comes by email. Not indexed on 2026-12-23 (500; control `obi` 200) |
| identifiers.org | Register the prefix `sstim`, sample `SensoryStimulation`, resolved through `https://w3id.org/sstim#{$id}`, with the Community Group as institution | Requested 2026-12-14 through its prefix form, which showed "Prefix registration request sent"; it sends no confirmation, and its curators answer by email. The resolver answered 400 for `sstim:SensoryStimulation` that night, and still on 2026-12-23 (control `GO:0008150` 200) |
| mcprush.com | A claim to this repository's listing, filed 2026-10-13 | No decision recorded ([MCP_DISTRIBUTION.md](MCP_DISTRIBUTION.md)) |
| EBI OLS4 | [ols4#1351](https://github.com/EBISPOT/ols4/pull/1351) | Closed 2026-09-17, over maintenance and community concerns |
| LovPortal (LIRMM) | Registration | Closed to deposits by design: its maintainer answered [lovportal#3](https://github.com/lovportal/project-management/issues/3) on 2026-09-10 that the prototype takes none yet |

---

## 6. Checked and not there

Each was read by an instrument that works: where a control is named, the same
request for a known entry succeeded.

| Place | Reading, 2026-12-12 unless dated |
|---|---|
| identifiers.org | 404 for `sstim`; control `go` 200. Requested 2026-12-14 (§5) |
| EBI OLS4 | 404; control `go` 200 |
| TIB Terminology Service | "Expected at least 1 result"; control `obi` 200. Suggested 2026-12-13 (§5) |
| Ontobee, MatPortal | 500 and 404; controls UBERON and EMMO 200. Ontobee hosts OBO ontologies only |
| bio.tools | 0 tools; control query 609. Listed since 2026-12-14 (§2.6) |
| mcp.so | 0 results; it lists only for a fee |
| Smithery | No page at the likely paths, while a known server's page answers 200; its search cannot be read |
| Docker Hub | Only images of SSTImap, an unrelated tool |
| Hugging Face | No models, datasets or spaces |
| Context7 | "Library /w3c-cg/sstim not found". Listed since 2026-12-13 (§2.5) |
| GitHub MCP registry | 0 results from its API |
| OpenTools, MseeP, Toolhouse, mcp-get, Turbo MCP, Composio, mcp.pizza, llms.txt Hub, Muse Directory, MCP Server Finder, Claude Marketplaces, YouTube | No entry in the page served to a script; some of these search in the browser, which a script does not run |
| Hacker News | 0 for the exact phrases `"w3id.org/sstim"`, `"sstim" ontology` and `"SSTIM Workbench"` |
| Bluesky (public API) | Five posts, all using "sstim" as slang |
| Mastodon | The `#sstim` hashtag exists with no use in the last week |
| Dev.to | 0 results from its API |
| Bing and DuckDuckGo, `"w3id.org/sstim"` | Only the project's own pages |
| LOD Cloud, AberOWL, Zazuko prefixes | Absent on 2026-09-05 and 2026-09-06 ([INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §3). The LOD Cloud has listed it since 2026-12-15 (§2.1); Zazuko has been asked (§5). AberOWL answered again on 2026-12-13, with 971 ontologies and not SSTIM (its `listOntologies` API) |
| Europe PMC | 0 for `"w3id.org/sstim"`, `"SCR_029394"` and `"sensory stimulation vocabulary"`; `SSTIM` alone returns 30 unrelated papers |
| arXiv | 0 for `SSTIM` and `"sensory stimulation vocabulary"` |
| Crossref, OpenCitations | No work names SSTIM; no citation of the concept DOI |
| Semantic Scholar, OpenAlex | No paper names SSTIM. OpenAlex finds only the deposit (§2.2), searching full text too |
| Zenodo and DataCite search | Only first-party records (the deposit and `music`) and the outside records already in §2.1 and §4.1 |
| Wikipedia in English, Portuguese, Italian and Spanish | 0, including `insource:"w3id.org/sstim"` in English |
| Stack Overflow, NeuroStars, OpenAI's community forum | 0 |
| GitHub Discussions | 0 |
| GitLab, npm search | GitLab: only SSTImap packaging and names that contain the letters. npm: only the two packages |
| Research Software Directory | 0 |
| Software Heritage origin search | Only the project's own origins (§2.3), among unrelated names |

---

## 7. What no instrument here can see

- **Refuse scripts:** BioPortal's web pages (Cloudflare; its API answers with the project's key, §2.1),
  mcpservers.org, Socket, libraries.io and Trustpilot. MCP Market and the
  Cursor directory sit behind a browser check, PulseMCP behind Cloudflare, with
  its old API retired and the new one keyed, and LobeHub and mcphub.io charge
  for automated access.
- **Down or broken:** prefix.cc over HTTPS (expired certificate; plain HTTP
  answers, §2.1), DBpedia Archivo (connection refused on 2026-12-12; on
  2026-12-23 its address served an unrelated page), AberOWL (502 for the
  control too on 2026-12-12, back on 2026-12-13, §6), and several OntoPortal
  instances (timeouts).
- **Literature:** Google Scholar and Google Dataset Search, Crossref Event Data
  (timed out), and Altmetric (403; its API now needs a key). Semantic Scholar
  refused the first request (429) and answered the second (§6).
- **Code:** grep.app and Codeberg (429 on both tries), PyPI's search (a browser
  check).
- **Social:** LinkedIn and X (sign-in walls), Reddit (403 to scripts), the
  image.sc forum (403), Lobsters (bot check), Bluesky's site search (403; its
  public API worked).
- **Installs and use:** installs of the ChatGPT and Claude plugins (signed-in
  portals only), the Claude directory's public page (not found), the local
  stdio server and the clients (no telemetry), conversations with AI
  assistants, talks, print, closed communities, and private repositories.

---

## 8. How this listing was made

The first sweep, on 2026-12-12, ran automated searches in parallel over four
kinds of surface (GitHub and package indexes; MCP, agent and plugin
directories; scholarly records, registries and archives; the open web and
social sites) and was finished by hand. Every outside place and every change of
state was then re-read with the instrument its row names. GitHub code and issue
search also returns private repositories this account can read, so each
repository was confirmed public before it was listed.

To repeat it:

```bash
# Code, issues and repositories (drop own and private hits, and false positives)
gh search code '"w3id.org/sstim"' --limit 100 --json repository,path,url
gh search issues '"w3id.org/sstim"' --include-prs --limit 100 --json repository,number,url,state
gh search issues sstim --include-prs --limit 100 --json repository,number,url,state
# repeat for "w3c-cg/sstim", "@sstim/core", "@sstim/mcp", "SSTIM Workbench",
# "io.github.w3c-cg/sstim", "sstim-mcp.netlify.app", "zenodo.21286974"
curl -s "https://registry.modelcontextprotocol.io/v0/servers?search=io.github.w3c-cg/sstim"
curl -s "https://api.openaire.eu/graph/v2/researchProducts?search=sstim"
curl -s "https://lov.linkeddata.es/dataset/api/v2/vocabulary/info?vocab=sstim"
curl -s "https://bartoc.org/api/data?uri=http://bartoc.org/en/node/21154"
curl -s "https://zenodo.org/api/records/25621081/communities"   # curl's own user agent
curl -s "https://web.archive.org/cdx/search/cdx?url=w3id.org/sstim*&output=json&fl=timestamp,original"
curl -s "https://sstim-mcp.netlify.app/usage?days=30"
```

**False positives to skip:** SSTImap (a template-injection tool, with many
forks and images), "sstim" as slang, the SST-1M telescope, Sandia's SST
simulator, and words that contain the letters, such as GNSSTime, guesstimate,
masstimes, wildernesstimes and SSTIMS internship repositories. STIMONT and
openMINDS' stimulation-approach terminology are different vocabularies.
"BSC lab" also names Binance Smart Chain tools.

Add a dated section for each later sweep, saying what changed, rather than
editing this one silently. When a place changes state, update its row and the
record that owns it.

### Second sweep, 2026-12-12

Later the same day, with instruments the first sweep had not used: ecosyste.ms
for dependents, Software Heritage's origin search and snapshot branches, Europe
PMC, arXiv, Crossref, OpenCitations, Semantic Scholar, OpenAlex, Zenodo and
DataCite searches, four Wikipedias, Stack Overflow, two Discourse forums, GitHub
Discussions, forks and topics, GitLab, npm search, the Research Software
Directory, the W3C API, and Anthropic's marketplace file and site. It found no
new outside use or mention: §6 holds the absences, and §7 the surfaces that
refused.

What changed:

- **Acted on:** the official MCP Registry entry was republished at 0.4.2
  (§1.4), and the weekly adoption snapshot now checks AgentAtlas,
  plug.directory, PublicMCPs and Awesome Copilot, with the outside evidence
  found here added to its ledger.
- **New rows:** Software Heritage's own copies of the three packages (§2.3),
  ecosyste.ms (§2.4), the group's participant count (§1.5) and the fork
  (§1.3).
- **Corrected:** the first sweep said Zenodo's deposits to Software Heritage
  stopped at 0.18.0. They are intermittent, 6 of 17 versions, and every
  release tag is in the archive anyway (§2.3). mcptry's 200 answers proved
  nothing by themselves, since the site answers 200 for any path; its page
  titles confirm both entries. prefix.cc is readable over plain HTTP, and
  its mapping is correct.
- **Changed since (2026-12-13):** `music` dropped its upper bound on `sstim`
  (§3). The first sweep's `< 0.5` was right when read; the cap left its
  default branch at 22:28 UTC on 2026-12-12, and 2.3.1 reached PyPI the next
  morning.

```bash
curl -s "https://packages.ecosyste.ms/api/v1/registries/pypi.org/packages/sstim"   # dependent_packages_count
curl -s "https://archive.softwareheritage.org/api/1/origin/search/sstim/?limit=100"
curl -s "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=%22w3id.org%2Fsstim%22&format=json"
curl -s "https://api.openalex.org/works?filter=fulltext.search:%22w3id.org%2Fsstim%22"
curl -s "https://api.w3.org/groups/cg/sstim/participations"                       # total
gh api repos/anthropics/claude-plugins-official/contents/.claude-plugin/marketplace.json --jq .content
curl -s -o /dev/null -w '%{http_code}' https://claude.com/marketplace/plugins/sstim-reference
```

### Follow-up, 2026-12-13

Acting on §9, on the maintainer's instruction to update every place that could
be updated:

- **Requested:** BARTOC's extent
  ([bartoc.org#426](https://github.com/gbv/bartoc.org/issues/426); its edit
  form cannot save changes from this account, so an issue is the route),
  Awesome Copilot's entry, through its version-update pull request
  ([awesome-copilot#7118](https://github.com/github/awesome-copilot/pull/7118)),
  and, by email, LOV's three missing versions and the repository Claude Plugin
  Hub indexes (§5).
- **Done directly:** the legacy repository's description now names it the
  legacy origin and points to `w3c-cg/sstim`, and Software Heritage visited
  both repositories again (§2.3).
- **Checked and already current:** Bioregistry (all four records name 0.21.0
  and `w3c-cg/sstim`), Wikidata (repository, documentation, and 0.21.0 as the
  preferred version) and FAIRsharing (its structured data names the `w3c-cg`
  documentation, which an earlier check had found pointing to the legacy
  origin).
- **Left as they are:** The Gilde, which updates in batches (§9), and
  directories that copy the MCP Registry, which follow it on their own.
- **Later the same day:** BARTOC applied #426 within hours (extent at 0.21.0,
  the unversioned namespace document as its download; publisher unchanged, §9).
  BioPortal, which the second sweep had recorded as unreadable, answered the
  project's API key: 0.21.0 is current, and the Released dates of the 0.19.0,
  0.20.0 and 0.21.0 rows and the current row's homepage and documentation were
  corrected ([REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md)).
  LovPortal's issue had been answered and closed on 2026-09-10, so §5 now says
  what its maintainer said. BARTOC's publisher and download were asked for in
  [bartoc.org#428](https://github.com/gbv/bartoc.org/issues/428) that
  afternoon. FAIRsharing's organisations, cross-references and downloads were
  updated in its signed-in editor: the group leads, BioPortal is linked, and no
  download names a version any more. What is still open is tracked in
  [TODO.md](../../TODO.md) §7, "Presence follow-ups".

### New listings, 2026-12-13

On the maintainer's instruction to add SSTIM wherever §6 found it absent and
the place suits it:

- **Asked:** Zazuko's prefix list
  ([zazuko/rdf-vocabularies#260](https://github.com/zazuko/rdf-vocabularies/pull/260)),
  which feeds `prefix.zazuko.com` and the `@zazuko/prefixes` package, with the
  `sstim:` prefix and the release's triples (§5).
- **Added:** `context7.json` at the repository root, which tells Context7
  which documentation to index.
- **Prepared, not yet made:** a Wikidata item for SSTIM Workbench, holding its
  RRID ([WORKBENCH_PRESENCE.md](WORKBENCH_PRESENCE.md) §5). Wikidata refused
  the edit under `maxlag` that afternoon: its query service was more than two
  hours behind.
- **Done that evening from the maintainer's account:** Context7, which
  indexed the repository within minutes (§2.5), and a suggestion to the TIB
  Terminology Service (§5). TIB's metadata shape, run here, raised no
  violations; the three warnings it did raise are fixed in `sstim-core.ttl`
  for 0.22.0. Past midnight, the bio.tools entry (§2.6). Its editor's topic
  and operation pickers draw no expand control, so only top-level terms can be
  chosen by clicking; the branches were opened from the browser console.
  Then the identifiers.org prefix request (§5), citing the Community Group's
  report, the concept DOI, and three registries that already list SSTIM:
  Bioregistry, BioPortal and FAIRsharing.
- **Judged unsuitable** and left alone: EBI OLS4, which declined in September
  (§5); Ontobee and MatPortal, which serve OBO and materials-science
  ontologies only; mcp.so, which lists only for a fee; Docker Hub and Hugging
  Face, where SSTIM has no images, models or datasets to publish; Wikipedia,
  which needs independent coverage SSTIM does not have yet; the Research
  Software Directory, whose instances list their own institutions' software;
  the literature indexes, which only a paper would reach; and the social sites
  and forums, where a post is outreach in the maintainer's voice rather than
  a listing.
- **Not now:** Smithery shut down its hosted services on 2026-10-31 and says
  it stays a public registry, run with Arcade.dev; its documentation pages
  answered 404, so there was no route to follow. AberOWL is back, without
  SSTIM, and its new site shows a script no way to add an ontology. The
  smaller MCP directories and GitHub's MCP registry are left for a later
  sweep.

---

## 9. Entries that are out of date

Found by this sweep, for whoever maintains each. Fixing them changes nothing
here except the row.

- **LOV** offers only 0.17.0 and 0.18.0, and its record has not changed since
  2026-09-29. Its stored files will name the group as publisher only once
  0.19.0 or later is added
  ([REGISTRY_SUBMISSIONS.md](../ontology/REGISTRY_SUBMISSIONS.md)). The three
  later versions were requested from its curator on 2026-12-13, and one Turtle
  file per version was sent on 2026-12-14 as an asset of each w3c-cg release.
- **BARTOC**'s extent describes 0.21.0 since 2026-12-13
  ([bartoc.org#426](https://github.com/gbv/bartoc.org/issues/426)). Its
  publisher is still "BSC Lab (Æterni Anima)" at `https://github.com/laBioSynCare`,
  which the files name only through 0.18.0; from 0.19.0 they name the group
  ([ADR 0059](../decisions/0059-community-group-publishes-sstim.md)). Its
  download is the development file, `0.22.0-dev` on 2026-12-13, not a release,
  and its curator plans to harvest fields from it. Both asked in
  [bartoc.org#428](https://github.com/gbv/bartoc.org/issues/428) on 2026-12-13,
  which its curator closed as completed on 2026-12-14. Read the record once
  bartoc.org answers again (§5) and drop this entry if both changed.
- **The Gilde** holds only `@sstim/mcp` 0.3.0. It changes only in its
  maintainer's periodic batches (the last to touch community toolsets was
  2026-11-16), so there is nothing to request.
