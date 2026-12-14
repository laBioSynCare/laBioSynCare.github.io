# Where SSTIM Workbench appears

**Status:** listing; a first full sweep and a second, deeper one, both on
2026-12-12 (UTC). Maintainer: Renato Fabbri.

This file lists every known place where SSTIM Workbench, the non-normative
reference application, is published, listed, used or mentioned, with the date
each was last checked. It was presented as BSC Lab until 23 August 2026
(commit `0e22efd`), so that name is searched too. [SSTIM_PRESENCE.md](SSTIM_PRESENCE.md)
does the same for SSTIM itself, and its opening section says what "every known
place" means, how the kinds are defined and what is left out. The same rules
hold here, and the same sweep produced both files.

The Workbench and the vocabulary share a repository, a Zenodo deposit and its
concept DOI, so a few places appear in both files. Here they are described as
they concern the application.

---

## 1. Published by the project

| Place | What | Checked | Record |
|---|---|---|---|
| [w3c-cg.github.io/sstim](https://w3c-cg.github.io/sstim/) | The application: Graph Navigator, SPARQL, Patch Studio, reference presets, published protocols, the field map, the ecosystem directory and the manual. Installable as an offline web app | 2026-12-12, 200 | [application architecture](../../src/README.md) |
| [labiosyncare.github.io](https://labiosyncare.github.io/) | The legacy origin, kept identical | 2026-12-12, 200 | CLAUDE.md §3.7 |
| [github.com/w3c-cg/sstim](https://github.com/w3c-cg/sstim) | Source, shared with the vocabulary | 2026-12-12, GitHub API | [SSTIM_PRESENCE.md](SSTIM_PRESENCE.md) §1.3 |
| Concept DOI [10.5281/zenodo.21286974](https://doi.org/10.5281/zenodo.21286974) | The Zenodo deposit; one version per SSTIM release (§2) | 2026-12-12, Zenodo API | [CITATION.cff](../../CITATION.cff), [codemeta.json](../../codemeta.json) |

---

## 2. Records that list it

| Place | What | Checked | Record |
|---|---|---|---|
| [Zenodo](https://doi.org/10.5281/zenodo.21286974) | 17 versions. Titled *BSC Lab* up to v0.15.0 (2026-08-17) and *SSTIM Workbench: Open Sensory Stimulation Platform and SSTIM Ontology* from v0.16.0 (2026-08-19). In the `biosyncare` and `linkeddata` communities | 2026-12-12, Zenodo API | [SSTIM_PRESENCE.md](SSTIM_PRESENCE.md) §2.2 |
| [SciCrunch, RRID:SCR_029394](https://scicrunch.org/resolver/RRID:SCR_029394) | Names SSTIM Workbench, also as "Sensory STIMulation Vocabulary Workbench", typed software resource, web service and data access protocol, freely available. Its description names Patch Studio and the published protocol examples, and ends "Formerly BSC Lab" | 2026-12-12, resolver JSON | [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §3 |
| [OpenAlex `W7167924725`](https://api.openalex.org/works/W7167924725) | The deposit, typed software; cited by none | 2026-12-12, OpenAlex API | [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §1 |
| [DataCite](https://api.datacite.org/dois/10.5281/zenodo.21286974) | The concept DOI's metadata; no citations | 2026-12-12, DataCite API | |
| [OpenAIRE Graph](https://api.openaire.eu/graph/v2/researchProducts?search=sstim) | Records under both titles, harvested from Zenodo; some are in the EOSC community | 2026-12-12, Graph API | |
| BioPortal project `SSTIMWB` | "SSTIM Workbench", with the `w3c-cg` site as its homepage, declaring SSTIM, MESH, UBERON and SNOMEDCT; listed among MESH's 16 projects and UBERON's 7 since 2026-09-06 | 2026-12-13, BioPortal API with the project's key | [INBOUND_REFERENCES.md](../ontology/INBOUND_REFERENCES.md) §2.3 |
| [bio.tools](https://bio.tools/sstim) | `biotools:sstim`, SSTIM's entry, which types it a web application among others and links the Workbench | 2026-12-14, bio.tools API | [SSTIM_PRESENCE.md](SSTIM_PRESENCE.md) §2.6 |
| [Software Heritage](https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/w3c-cg/sstim) | Both repositories archived, last visited 2026-12-13 at this project's request (full visits of both); the archived snapshot of `w3c-cg/sstim` holds every release tag | 2026-12-13, Software Heritage API | [SSTIM_PRESENCE.md](SSTIM_PRESENCE.md) §2.3 |
| [Internet Archive](https://web.archive.org/web/*/w3c-cg.github.io/sstim/*) | 538 captures of 307 URLs of `w3c-cg.github.io/sstim` since 2026-09-06; 380 of 306 of the legacy origin since 2026-08-01 | 2026-12-12, CDX API | |

---

## 3. Used by others

| Place | What | Since | Checked |
|---|---|---|---|
| [oekazuma/svelte-vitals](https://github.com/oekazuma/svelte-vitals) | A SvelteKit static analyser lists the application among the apps in its test corpus (`scripts/corpus/targets.json`) and keeps a verdict file for it ([#817](https://github.com/oekazuma/svelte-vitals/pull/817)) | 2026-10-07 | 2026-12-12, code search and GitHub API |

No outside party is known to run the application for its own work. Nothing
here could see that if it happened (§6).

---

## 4. Mentioned

| Place | What | Date | Checked |
|---|---|---|---|
| [ror-community/ror-updates#46111](https://github.com/ror-community/ror-updates/issues/46111) | A request to register Æterni Anima in ROR, filed through ROR's form, names "SSTIM Workbench, formerly BSC Lab" and the concept DOI. Declined on 2026-12-02 for insufficient evidence of qualifying research activity | 2026-11-29 | 2026-12-12, GitHub API |
| [TheIdeaPlace/GHManage#40](https://github.com/TheIdeaPlace/GHManage/issues/40) | A bug report about a repository manager quotes the repository's description, which names SSTIM Workbench | 2026-10-17 | 2026-12-12, GitHub API |

---

## 5. Checked and not there

| Place | Reading, 2026-12-12 |
|---|---|
| Wikidata | No item for SSTIM Workbench or for BSC Lab; the only SSTIM item is `Q141325360`, for the vocabulary. An item is prepared, with the RRID, the site, Apache 2.0 and a link to `Q141325360`, and waits for Wikidata's lag to clear (§6) |
| bio.tools | 0 tools for `sstim`; control query 609. Listed since 2026-12-14, within SSTIM's entry (§2) |
| Hacker News | 0 for the exact phrase `"SSTIM Workbench"` |
| Web search, `"SSTIM Workbench"` | Only the project's own pages, the W3C group pages, PyPI and a directory entry for the hosted MCP endpoint |
| silentstars.dev | Reported by another check to list the legacy repository; not in its sitemap or in its server-rendered listings, so not confirmed |
| Europe PMC | 0 for `"SCR_029394"`: no paper in its index cites the RRID |
| OpenAlex, DataCite and Zenodo search, `"SSTIM Workbench"` | Only the deposit itself |
| Wikipedia in English, Portuguese, Italian and Spanish | 0 for `SSTIM` |

---

## 6. What no instrument here can see

- **Use of the application:** it keeps no analytics, sign-ins and saved
  annotations are not read, installs of the offline app are not counted, and
  GitHub Pages keeps no logs this project can read.
- **BioPortal**'s web pages refuse scripts; its API, read with the project's
  key, is what §2 reports.
- **RRID citations** outside Europe PMC's index, and SciCrunch's own mention
  counts, were not read.
- Every surface in [SSTIM_PRESENCE.md](SSTIM_PRESENCE.md) §7 applies here too.

Repeat the sweep as SSTIM_PRESENCE.md §8 describes, adding the search terms
`"SSTIM Workbench"`, `"BSC Lab" sstim`, `labiosyncare.github.io` and
`RRID:SCR_029394`, and add a dated section for what changed.

### Second sweep, 2026-12-12

The instruments of SSTIM_PRESENCE.md's second sweep found nothing new for the
Workbench either. They added the absences in §5 and the release tags in the
Software Heritage row, and the SciCrunch record was read again in full.

### Follow-up, 2026-12-13

SSTIM_PRESENCE.md's follow-up touched the Workbench in one place: Software
Heritage visited both repositories again (§2). Nothing else listed here needed
a request.

The new-listings round the same day (SSTIM_PRESENCE.md §8) prepared two places
for the Workbench, both in §5: a Wikidata item, refused under `maxlag` while
Wikidata's query service lagged, and a bio.tools entry, which needs the
maintainer's account. The bio.tools entry was made on 2026-12-14, as one
entry for SSTIM that names the Workbench as its web application (§2).
