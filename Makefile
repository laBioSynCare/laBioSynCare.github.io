# pyshacl console script: provided by the Nix flake (top-level `pyshacl`) and by
# `pip install pyshacl`. Override with `make PYSHACL='python3 -m pyshacl'` if needed.
# ROBOT is provided by the Nix flake. Override with `ROBOT='java -jar /path/to/robot.jar'`.
PYSHACL    ?= pyshacl
ROBOT      ?= robot
REASONER   ?= hermit
PYTHON     ?= python3
EXPORT_DIR ?= dist/ontology
WIDOCO     ?= widoco
DOCS_DIR   ?= dist/ontology/docs
WIDOCO_CONF := docs/ontology/widoco.properties
PYLODE     ?= pylode
VOCAB_DOCS_DIR ?= dist/ontology/docs/vocab
WAT2WASM   ?= wat2wasm
# The dev shell carries firebase-tools (flake.nix); outside it, npx fetches one.
FIREBASE   ?= $(if $(shell command -v firebase 2>/dev/null),firebase,npx firebase-tools)
FIREBASE_PROJECT ?= biosyncare-lab
WORKLET_DIR := static/worklets
WASM_WAT   := $(WORKLET_DIR)/bsc-osc.wat
WASM_OUT   := $(WORKLET_DIR)/bsc-osc.wasm
SHAPES     := static/ontology/sstim-shapes.ttl
# The BSC framework's own vocabulary and shapes (ADR 0061). Outside the
# manifest and every SSTIM snapshot; validated here because the committed BSC
# Lab instances use them.
BSC_VOCAB  := static/ontology/frameworks/bsc/bsc-vocab.ttl
BSC_SHAPES := static/ontology/frameworks/bsc/bsc-shapes.ttl
CORE_SHAPES := static/ontology/sstim-core-shapes.ttl
VOCAB      := static/ontology/sstim-vocab.ttl
ALIGNMENTS := static/ontology/sstim-alignments.ttl
EXPOSURE   := static/ontology/sstim-exposure.ttl
PATCH_STUDIO := static/ontology/sstim-patch-studio.ttl
STIMULUS   := static/ontology/sstim-stimulus.ttl
ECOSYSTEM  := static/ontology/sstim-ecosystem.ttl
PRIVATE_ECOSYSTEM_SHAPES := static/ontology/sstim-ecosystem-private-shapes.ttl
PRIVATE_ECOSYSTEM_FIXTURE := test/fixtures/rdf/ecosystem-private/synthetic-terminal-ledger.ttl
PUBLIC_ECOSYSTEM ?=
PRIVATE_LEDGER ?=
PUBLIC_ECOSYSTEM_ARG = $(if $(strip $(PUBLIC_ECOSYSTEM)),--public-candidate "$(PUBLIC_ECOSYSTEM)",)
PRIVATE_LEDGER_ARG = $(if $(strip $(PRIVATE_LEDGER)),--private-ledger "$(PRIVATE_LEDGER)",)
SHACL_WORKERS ?=
SHACL_WORKERS_ARG = $(if $(strip $(SHACL_WORKERS)),--shacl-workers "$(SHACL_WORKERS)",)
MANIFEST := static/ontology/manifest.json
MANIFEST_CLI := node scripts/sstim-manifest.mjs
CORE_PROFILE_MODULES := $(shell $(MANIFEST_CLI) files core)
FULL_SEMANTIC_MODULES := $(shell $(MANIFEST_CLI) files full)
ONTOLOGY_MODULES := $(shell $(MANIFEST_CLI) files full --with-shapes)
# The manifest CLI lists nothing when a module's checksum is stale, and `cat`
# given no files then waits on stdin for ever: shacl-full hung that way twice on
# 2026-10-06. A recipe reads a module list through this, so an empty list stops
# that target with the fix instead.
modules = $(or $(strip $($(1))),$(error $(1) is empty: the manifest listed no modules, probably because a checksum is stale. Run `node scripts/sstim-manifest.mjs sync-checksums`))
# BioPortal ingests a single root file and does not follow dct:isPartOf, so the
# browsable term modules are merged into one OWL file. SHACL shapes are excluded
# (validation constraints, not browsable terms). The RDF closure is unioned
# before OWL translation, and the bundle is explicitly assigned the root IRI.
#
# **Built from the frozen release, not from the live line.** BioPortal pulls
# https://labiosyncare.github.io/ontology/sstim-full.owl nightly. CI historically
# regenerated it on every push to main, so building from the working sources fed
# BioPortal a development snapshot every night. (The pending OLS4 configuration
# is separately pinned to a versioned snapshot URL.) BioPortal's submission
# history is a list of them: 0.15.0-dev, 0.16.0-dev, 0.17.0-dev, each parsed and
# indexed, its "Version information" reading a mutable line that no one can cite,
# and its Version IRI stuck at 0.14.0 because a -dev bundle correctly carries
# none and BioPortal kept the last one it saw.
#
# A stable URL a registry polls is a promise about the current *release*. The
# released version is read from void.ttl, which is the file that defines what is
# citable, and the modules come from that version's frozen directory — so this
# artifact changes only when a release is cut.
#
# The merge is then post-processed: `robot merge` unions sixteen module headers
# onto one ontology node, so the bundle asserted nineteen titles, sixteen
# descriptions and six creation dates about one ontology. BioPortal picked
# "August 1, 2026" — the day the ADR 0043 split created eight module files —
# over the 2026-04-12 the Kernel states, and rendered the description as every
# module blurb joined by commas.
BIOPORTAL_CONTEXT = $(PYTHON) scripts/bioportal-release.py
# Recursively expanded on purpose: ordinary source validation during the
# pre-snapshot release phase must not try to resolve a frozen distribution that
# does not exist yet. BioPortal targets call the fail-closed resolver first;
# these fields can therefore never fall back to mutable top-level sources.
BIOPORTAL_RELEASE = $(shell $(BIOPORTAL_CONTEXT) --field release 2>/dev/null)
BIOPORTAL_KERNEL = $(shell $(BIOPORTAL_CONTEXT) --field kernel 2>/dev/null)
BIOPORTAL_MODULE_COUNT = $(shell $(BIOPORTAL_CONTEXT) --field module-count 2>/dev/null)
BIOPORTAL_SOURCE_CLOSURE = $(shell $(BIOPORTAL_CONTEXT) --field source-closure-sha256 2>/dev/null)
BIOPORTAL_INTEGRITY_LEDGER := scripts/bioportal-release-integrity.json
BIOPORTAL_OUT ?= dist/ontology/sstim-full.owl
INSTANCE_ROOT := static/ontology/instances
INSTANCE_FILES := $(sort $(wildcard $(INSTANCE_ROOT)/*/*.ttl) $(wildcard $(INSTANCE_ROOT)/*/*/*.ttl))
DEV_HOST   ?= 127.0.0.1
DEV_PORT   ?= 4173
PREVIEW_HOST ?= $(DEV_HOST)
PREVIEW_PORT ?= 4174
DEPLOY_URL   ?= https://w3c-cg.github.io/sstim

# Every remote this repository publishes to. `git push` updates one of them and
# a lagging w3c-cg mirror is invisible from here, so pushing goes through
# `make push`. See CLAUDE.md 3.7.
GIT_REMOTES ?= origin w3c-cg

.PHONY: disjointness-check build check migrate-test session-conformance truth-audit verify-deploy push pull deploy-firestore-rules firestore-rules-test dev ecosystem-contract ecosystem-publish export export-check export-records export-records-check publish-latest publish-releases publish-releases-check context-roundtrip verify-snapshots bioportal-bundle bioportal-bundle-candidate bioportal-bundle-verify bioportal-ledger-check bioportal-metadata-test bioportal-reproducible ontology-docs vocab-docs preview quality-audit reason shacl shacl-core shacl-full shacl-modules shacl-instances shacl-instances-released shacl-private-ecosystem shacl-session-negative shacl-session-projection shacl-public-claim-gate shacl-adr-0061 shacl-gb-02 shacl-coverage source-links entailment-check validate-profile preset-contract examples-check sstim-package sstim-package-build term-index term-index-check migration-guide-check adr-index definition-coverage language-coverage hed-crosswalk hed-bundle hed-bundle-check hed-roundtrip registry-verify alignment-verify wikidata-statements wikidata-inbound traffic-snapshot adoption-snapshot wikidata-submit signal-layer protocol-layer sparql-sanity snapshot test validate validate-release-source wasm help manifest-check module-boundaries core-profile-contract full-equivalence w3id-routes w3id-live release-dryrun studio-browser-check

## Build the production bundle
build:
	npm run build

## Run SvelteKit sync and static checks
check:
	npm run check

## Prove a person can leave one instance and arrive at another intact: serves
## the build on two ports (two origins, so genuinely separate localStorage),
## exports everything from A, imports into B under a different account, and
## checks the re-export from B matches A byte-for-byte.
migrate-test:
	node scripts/migration-two-origin.mjs

## Session-interchange conformance: package a patch as a portable scientific
## object on one instance, open it on a second (separate origin), and check
## Level 1 semantic equivalence (identical SSTIM projection and mapping report),
## Level 2 execution-parameter equivalence (no parameter drift, modulation
## intact, re-package byte-identical) and the privacy boundary. Level 3
## (rendered-signal comparison) is declared not attempted.
session-conformance:
	node scripts/session-conformance.mjs

## Assert the repository's prose matches the repository. Derives the release
## version, DOI and module list from manifest.json and void.ttl, then checks the
## release-bearing prose against them: no superseded version, development line
## or DOI advertised as current, and no shipped capability described as future
## work. Also checks that every relative link in every tracked .md resolves.
truth-audit:
	node scripts/truth-audit.mjs

## Assert a deployed instance serves the commit it should. Fetches
## build-info.json from DEPLOY_URL and compares against COMMIT (default: local
## git HEAD). Run against the live site after a deploy, or any self-hosted
## instance. See scripts/gen-build-info.mjs for why this exists.
verify-deploy:
	node scripts/verify-deploy.mjs $(DEPLOY_URL) $(COMMIT)

## Push the current branch and its annotated tags to every remote in
## GIT_REMOTES, then read each remote back and prove the branch arrived.
##
## Plain `git push` updates one remote, and the drift it leaves cannot be seen
## from here: the legacy origin keeps answering every URL while `w3c-cg/sstim`,
## the repository registry records and the published packages name as the
## source, serves 404 for anything newer. "Every commit reaches both
## repositories" has been written down since 2026-08-23 and was violated twice,
## so it is a command now. See CLAUDE.md 3.7.
push:
	@set -e; \
	branch="$$(git rev-parse --abbrev-ref HEAD)"; \
	head="$$(git rev-parse HEAD)"; \
	for remote in $(GIT_REMOTES); do \
		git remote get-url "$$remote" >/dev/null 2>&1 || { \
			echo "push: FAILED, remote '$$remote' is not configured (see CLAUDE.md 3.7)"; \
			exit 1; \
		}; \
	done; \
	for remote in $(GIT_REMOTES); do \
		echo "==> $$remote"; \
		git push --follow-tags "$$remote" "$$branch"; \
	done; \
	for remote in $(GIT_REMOTES); do \
		landed="$$(git ls-remote "$$remote" "refs/heads/$$branch" | cut -f1)"; \
		[ "$$landed" = "$$head" ] || { \
			echo "push: FAILED, $$remote/$$branch is at $${landed:-no such branch}, expected $$head"; \
			exit 1; \
		}; \
	done; \
	echo "push: $$branch at $$(git rev-parse --short HEAD) reached $(GIT_REMOTES)"

## Fetch every remote in GIT_REMOTES (with tags), fast-forward the current
## branch to each remote's copy of it, and report where each remote stands.
##
## Fast-forward only: a diverged branch stops the command instead of creating
## a merge commit nobody asked for. It also stops, after the pull, if the two
## remotes disagree with each other, because that is the mirror drift
## `make push` exists to prevent (CLAUDE.md 3.7). Needs a clean-enough tree
## for git to fast-forward; it never stashes or rebases.
pull:
	@set -e; \
	branch="$$(git rev-parse --abbrev-ref HEAD)"; \
	for remote in $(GIT_REMOTES); do \
		git remote get-url "$$remote" >/dev/null 2>&1 || { \
			echo "pull: FAILED, remote '$$remote' is not configured (see CLAUDE.md 3.7)"; \
			exit 1; \
		}; \
	done; \
	for remote in $(GIT_REMOTES); do \
		echo "==> $$remote"; \
		git fetch --tags "$$remote"; \
	done; \
	for remote in $(GIT_REMOTES); do \
		ref="refs/remotes/$$remote/$$branch"; \
		git rev-parse --verify --quiet "$$ref" >/dev/null || { \
			echo "pull: $$remote has no branch '$$branch', skipped"; \
			continue; \
		}; \
		if git merge-base --is-ancestor "$$ref" HEAD; then \
			echo "pull: $$remote/$$branch has nothing HEAD lacks"; \
		elif git merge-base --is-ancestor HEAD "$$ref"; then \
			git merge --ff-only "$$ref"; \
		else \
			echo "pull: FAILED, $$branch has diverged from $$remote/$$branch; rebase or merge by hand"; \
			exit 1; \
		fi; \
	done; \
	head="$$(git rev-parse HEAD)"; \
	behind=""; \
	for remote in $(GIT_REMOTES); do \
		theirs="$$(git rev-parse --verify --quiet "refs/remotes/$$remote/$$branch" || true)"; \
		[ "$$theirs" = "$$head" ] || behind="$$behind $$remote"; \
	done; \
	if [ -n "$$behind" ]; then \
		echo "pull: $$branch at $$(git rev-parse --short HEAD); not at this commit:$$behind (run make push)"; \
		exit 1; \
	fi; \
	echo "pull: $$branch at $$(git rev-parse --short HEAD), identical on $(GIT_REMOTES)"

## Build the static site as an immutable Nix package (result/share/bsc-lab).
## Bit-reproducible: `nix build --rebuild` produces an identical output.
## Deployable as a NixOS module (nixosModules.default) or an OCI image
## (nix build .#oci). See docs/technical/PORTABLE_DEPLOYMENT.md.
package:
	nix build
	@echo "package: result/share/bsc-lab — serve with any static web server"

## Build with NO Firebase configuration and prove the result is a working,
## credential-free static deployment.
##
## BSC_ENV_DIR points Vite at an empty directory: Vite loads the project-root
## .env in every mode, so merely unsetting VITE_FIREBASE_* still inlines a
## developer's local key and the test would pass while proving nothing.
##
## Note this rebuilds dist/ without credentials, then moves it to dist-smoke/.
## Run `make build` afterwards if you need a configured dist/ back.
smoke-static:
	@rm -rf dist-smoke
	@tmp=$$(mktemp -d); \
		BSC_ENV_DIR=$$tmp npm run build >/dev/null; \
		status=$$?; rmdir $$tmp; \
		[ $$status -eq 0 ] || exit $$status
	@mv dist dist-smoke
	@node scripts/smoke-static.mjs dist-smoke

## Drive the built Patch Studio in a real browser at a project-page mount.
## Catches what unit tests cannot see: clipped captions, controls scrolled out
## of reach, and links that escape the deployment. Add WITH_GRAPH=1 for the
## graph round trip, which needs several minutes.
studio-browser-check:
	@rm -rf dist-browser
	@SSTIM_BASE_PATH=/sstim npm run build >/dev/null
	@mv dist dist-browser
	@node scripts/studio-browser-check.mjs dist-browser /sstim $(if $(WITH_GRAPH),--with-graph,)

## Start the local Vite dev server on the standard host/port
dev:
	npm run dev -- --host $(DEV_HOST) --port $(DEV_PORT)

## Deploy Firestore security rules to the configured Firebase project
deploy-firestore-rules:
	$(FIREBASE) deploy --project $(FIREBASE_PROJECT) --only firestore:rules

## Run the annotation rules under the Firestore emulator (GB-03): that a
## signed-out reader gets no account ID, that only a note's author can publish,
## change or withdraw its public copy, and that the app's own writes pass.
## firebase-tools needs Java 21, which the dev shell does not carry, so the
## flake's own nixpkgs supplies it here. Run it before deploy-firestore-rules.
firestore-rules-test:
	@jdk="$$(nix build --no-link --print-out-paths --inputs-from . nixpkgs#jdk21)" && \
	PATH="$$jdk/bin:$$PATH" $(FIREBASE) emulators:exec --only firestore --project demo-sstim \
		"npx vitest run src/rdf/annotations/annotationRules.emulator.test.js"

## Preview the production build on a stable local host/port
preview: build
	npm run preview -- --host $(PREVIEW_HOST) --port $(PREVIEW_PORT)

## Validate core ontology against shapes
shacl-core:
	@tmp="$$(mktemp)"; \
	trap 'rm -f "$$tmp"' EXIT; \
	cat $(call modules,CORE_PROFILE_MODULES) > "$$tmp"; \
	$(PYSHACL) -s $(CORE_SHAPES) "$$tmp"

## Validate the manifest-defined Full semantic closure against the Full shapes.
## This was two targets, shacl-vocab and shacl-exposure, running the identical
## command (GB-11). Neither scope can be narrower: the vocabulary cannot be
## validated in isolation (ADR 0034: technique identity is vocabulary-owned while
## characteristic delivery media are exposure-owned), and Exposure's constraints
## need the same closure. `shacl-modules` adds the shape modules themselves and
## remains the whole-set authority.
shacl-full:
	@tmp="$$(mktemp)"; \
	trap 'rm -f "$$tmp"' EXIT; \
	cat $(call modules,FULL_SEMANTIC_MODULES) > "$$tmp"; \
	$(PYSHACL) -s $(SHAPES) "$$tmp"

## Validate the complete ontology module set, including module metadata
shacl-modules:
	@tmp="$$(mktemp)"; \
	trap 'rm -f "$$tmp"' EXIT; \
	cat $(call modules,ONTOLOGY_MODULES) > "$$tmp"; \
	$(PYSHACL) -s $(SHAPES) "$$tmp"

## Validate RDF instances against shapes with ontology + vocabulary context
shacl-instances:
	@if [ -z "$(strip $(INSTANCE_FILES))" ]; then \
		echo "shacl-instances: skipped ($(INSTANCE_ROOT) has no .ttl instances)"; \
	else \
		tmp="$$(mktemp)"; shapes="$$(mktemp)"; \
		trap 'rm -f "$$tmp" "$$shapes"' EXIT; \
		cat $(call modules,FULL_SEMANTIC_MODULES) $(BSC_VOCAB) $(INSTANCE_FILES) > "$$tmp"; \
		cat $(SHAPES) $(BSC_SHAPES) > "$$shapes"; \
		$(PYSHACL) -s "$$shapes" "$$tmp"; \
	fi

## Validate the same instances against the newest *released* shapes, which are
## what a reader who validates a record gets. A record that needs an unreleased
## change is listed in the script with its CHANGELOG entry.
shacl-instances-released:
	$(PYTHON) scripts/instances-against-release.py

## Validate the synthetic external/private audit ledger with its separate profile
shacl-private-ecosystem:
	@tmp="$$(mktemp)"; \
	trap 'rm -f "$$tmp"' EXIT; \
	cat $(call modules,FULL_SEMANTIC_MODULES) $(PRIVATE_ECOSYSTEM_FIXTURE) > "$$tmp"; \
	$(PYSHACL) -s $(PRIVATE_ECOSYSTEM_SHAPES) -i rdfs "$$tmp"

## Assert the session SHACL-SPARQL constraints reject what they claim to. The
## positive suites only prove conforming data conforms, and rdf-validate-shacl
## strips sh:sparql — so without this a broken constraint would pass everything.
shacl-session-negative:
	$(PYTHON) scripts/session-shapes-negative.py

## Assert every clause of the public-claim applicability contract is
## load-bearing (KR-04, ADR 0050). The gate is a conjunction of eight clauses
## and no committed preset sits above C1, so it never fires on real data: a
## clause deleted by a careless edit would be invisible to every other check.
shacl-public-claim-gate:
	$(PYTHON) scripts/public-claim-gate-negative.py

## ADR 0061's rules, made to fail one at a time: a delivery status outside a
## scoped assertion, a breath guide that is not the preset's own or is under
## 3 s, and a catalog voice in no grouped preset. Conforming data conforms with
## or without a rule, so only a rejection proves it is there.
shacl-adr-0061:
	$(PYTHON) scripts/adr-0061-negative.py

## GB-02: every current SSTIM property is mentioned by a shape, and every
## instance in SSTIM's data is targeted by a shape for its class, or excused
## with a reason. Until 0.19.0, 84 properties and the instances of 13 classes
## were neither, and no gate measured it.
shacl-coverage:
	$(PYTHON) scripts/shacl-coverage.py

## GB-02's rules, made to fail: the review's own reproduction against the real
## data (five triples, each rejected for its own reason, and nothing else), and
## one synthetic record per rule written for the instances no shape targeted.
shacl-gb-02:
	$(PYTHON) scripts/gb-02-negative.py

## Validate the RDF the session projection actually emits, with SHACL-SPARQL
## active. The vitest harness beside the producer strips sh:sparql and
## shacl-instances only covers committed files, so without this the projection's
## output is never checked against the cross-field constraints — which is how a
## rounding bug put delivered duration above elapsed duration and passed.
shacl-session-projection:
	@set -e; \
	tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	node scripts/session-projection-emit.mjs "$$tmpdir/graphs"; \
	count=0; \
	for graph in "$$tmpdir"/graphs/*.ttl; do \
		[ -f "$$graph" ] || continue; \
		cat $(call modules,FULL_SEMANTIC_MODULES) "$$graph" > "$$tmpdir/merged.ttl"; \
		$(PYSHACL) -s $(SHAPES) "$$tmpdir/merged.ttl" | grep -q "Conforms: True" \
			|| { echo "FAILED: $$(basename "$$graph")"; $(PYSHACL) -s $(SHAPES) "$$tmpdir/merged.ttl"; exit 1; }; \
		count=$$((count + 1)); \
	done; \
	if [ "$$count" -eq 0 ]; then \
		echo "shacl-session-projection: FAILED — no projected graphs to validate"; \
		exit 1; \
	fi; \
	echo "shacl-session-projection: passed ($$count projected graphs conform)"

## Assert no frequency band claims an outcome, and that every association ADR
## 0049 moved off the band scope notes is still recorded on its oscillation —
## as an evidence claim with a tier or a dated knowledge-status assertion. Two
## checks in opposite directions: the first stops a Hz interval claiming to
## relax anyone, the second stops the repair becoming a deletion.
band-scope-notes:
	$(PYTHON) scripts/check-band-scope-notes.py

## Test that the declared loss in the HED bundles is real and exactly as
## declared (ADR 0025 decision 7). All three bundles are reversed — an artifact
## nobody round-tripped is the unexercised case this gate exists to prevent. Documenting loss in a manifest is not a test:
## a manifest can claim loss that does not exist, or miss loss that does, and a
## consumer then trusts a sentence rather than a property. Reverses every emitted
## HED string through the crosswalk and asserts soundness, that every ambiguous
## row declares it, and — the direction nobody checks — that no unique mapping
## claims a collision, since overclaimed loss reads as caution and is still wrong.
hed-roundtrip:
	$(PYTHON) scripts/check-hed-roundtrip.py

## Generate the ADR 0025 demonstrators: three synthetic native+HED conformance
## bundles. Each reads a session fixture, walks its event timeline on the session
## clock, and emits a BIDS-style events.tsv whose sidecar assembles HED from the
## categorical event_id and parameter columns. sstim_event_id preserves the
## per-occurrence source join; no event_type or materialised HED column is
## emitted. The manifest carries artifact hashes, pinned versions, cross-artifact
## ids, the clock assumption, and what the HED projection cannot carry.
##
## One bundle per stimulus shape decision 5 names, because one bundle could only
## ever test the easiest of them:
##
##   test/fixtures/hed-bundle             fixed; events are the whole story
##   test/fixtures/hed-bundle-segmented   stepped; piecewise events, each carrying
##                                        its parameter kind and new value
##   test/fixtures/hed-bundle-modulated   continuous; a Martigli breathing period
##                                        gliding mp0 to mp1, carrying a linked trace
##
## Decision 5 forbids flattening a time-varying stimulus "into a misleading
## single row" and allows either piecewise events or a linked trace. Both are
## now available: sstim-v:eventParameterChanged and the parameter-kind scheme
## landed 2026-08-18, and before that a sstim:SessionEvent could carry only its
## type and its clock offset. Which one applies is not a preference — a discrete
## change the specification does not contain is an event, a modulation it
## declares in full stays declarative and is rendered. The generator refuses to
## write a continuously modulated bundle without a trace.
##
## The trace runs on delivered time: the breathing arc advances only while audio
## is playing, so the pause at 190 s displaces every later sample, and samples
## inside the pause are n/a rather than interpolated. Writing a value there would
## assert an exposure that did not happen.
hed-bundle:
	$(PYTHON) scripts/generate-hed-bundle.py

## Assert the committed bundles match what the generator produces now, and are
## correct as well as current. Same regenerate-and-compare pattern as
## term-index-check, plus the content checks decision 7 asks for: sidecar-assembled
## HED revalidates and agrees row-for-row with the crosswalk, every sstim_event_id
## resolves to a sstim:SessionEvent in the source graph, each source conforms to
## the Full-profile shapes, and each trace agrees with its own events.tsv about
## when delivery was open.
##
## Staleness and correctness are checked independently, against the freshly
## regenerated copy. They were not at first, and the semantic checks sat behind
## the byte comparison where they could never fire: a generator that stopped
## emitting traces reported "bundle-manifest.json is stale" and never said that
## it had flattened a time-varying stimulus.
##
## The SHACL pass validates every source in one run over their union, because
## parsing the sixteen Full modules per bundle cost ~8s each and this runs in CI
## on every push; a failure re-validates each source alone to attribute it. Pass
## --no-shacl to skip it entirely while iterating.
hed-bundle-check:
	$(PYTHON) scripts/generate-hed-bundle.py --check

## Validate the SSTIM to HED crosswalk with hedtools against the pinned schema
## (ADR 0025 decision 7). HED is a generated profile, not primary storage, so the
## mapping table is the part that rots silently.
##
## This replaced a regex that only checked whether each tag name appeared in the
## schema XML, and the replacement paid for itself immediately: every temporal
## mapping in crosswalk 0.1.0 was invalid HED. Onset, Offset, Pause and Inset are
## scope tags requiring exactly one paired Def/, and the map wrote them bare. All
## those tags exist, so the regex passed a string that would never have validated
## anywhere — a confident wrong answer, which is worse than no check.
##
## Also asserts the map covers SessionEventTypeScheme exactly, and that any two
## event types emitting identical HED both declare what a HED-only consumer
## loses. See hed-roundtrip for whether those declarations are true.
##
## Finally it checks the prose that restates these counts. Crosswalk 0.2.0 took
## the lossy count from six to five and three sentences kept saying six, so the
## numbers the ADR and the generator quote are now compared against the map;
## crosswalk 0.5.0 takes the current count to nine after the two new collision
## pairs. A pattern that matches nothing fails too — a check that stopped looking
## is not a check that passed.
hed-crosswalk:
	$(PYTHON) scripts/check-hed-crosswalk.py

## Measure what the public registries actually say about SSTIM. NETWORK, opt-in,
## and deliberately NOT part of `make validate` — every other gate here is
## offline and deterministic, and this one would fail on a third party's outage.
##
## It exists because the registry tracker records *external* state, which rots
## with nothing noticing. prefix.cc had served `sstim -> https://w3id.org/sstim/`
## since before 2026-07-11 while the ontology declares `https://w3id.org/sstim#`
## and the tracker said so and marked it DONE. Every term IRI built from that
## prefix is a 404. Nobody had fetched it, partly because prefix.cc's TLS
## certificate expired 2025-12-31 and the ordinary https check dies first.
##
## Reports three states, not two: an unreachable registry is INCOMPLETE, never
## absence, and does not set the exit status (CLAUDE.md §3.6).
registry-verify:
	$(PYTHON) scripts/verify-registries.py

## Dereference every external mapping the ontology asserts, at the authority that
## mints the identifier. NETWORK, opt-in, and not part of `make validate`, for
## the same reason `registry-verify` is not.
##
## Three published mappings here have been wrong: band QIDs that resolved to a
## Van Halen album and a stock exchange, MeSH D012910 recorded as sensory
## stimulation when the NLM record is Snake Venoms, and SNOMED 229070002
## recorded as sensory stimulation when it denotes stretching exercises. Every
## gate in this repository passed all three, because an external identifier is
## opaque to Turtle parsing, SHACL and HermiT alike; only the owning service can
## say what it denotes (CLAUDE.md §3.6).
##
## Checks that each target exists, is not obsolete or retired, is a concept
## rather than a paper about the concept, and carries owl:Axiom provenance with
## a dct:date. For exactMatch and closeMatch it also reports REVIEW when the
## authority's label shares no word with SSTIM's, which is the only check that
## sees the D012910 and 229070002 class of error: both identifiers exist and are
## active, and only their meaning is wrong. `--offline` runs the structural half
## with no network. Unreachable is INCOMPLETE and does not set the exit status.
alignment-verify:
	$(PYTHON) scripts/verify-alignments.py verify

## Emit the statements that make Wikidata point back at SSTIM, and measure which
## of them exist. Every mapping this repository publishes points outward; until
## a Wikidata item carries an SSTIM IRI, a reader who lands on `alpha wave` has
## no path here and no reconciliation tool can find us from an identifier it
## already holds.
##
## `item` prints the QuickStatements block creating the item for the ontology,
## with title, dates, licence and DOI read from sstim-core.ttl and void.ttl.
## `statements` derives the reciprocal P2888 statements from the alignment
## module, inverting broad and narrow because containment reads the other way
## round when written on the Wikidata side. `inbound` (NETWORK) reads the claims
## of the exact items SSTIM maps and reports how many link back.
##
## Nothing here edits Wikidata. A signed-in human pastes the batch, because
## WIKIDATA_CONTRIBUTION.md requires the named account and its disclosure.
wikidata-statements:
	$(PYTHON) scripts/wikidata-statements.py item
	@echo
	$(PYTHON) scripts/wikidata-statements.py statements $(if $(STATED_IN),--stated-in $(STATED_IN),)

wikidata-inbound:
	$(PYTHON) scripts/wikidata-statements.py inbound

## Snapshot the GitHub traffic of this repository and w3c-cg/sstim into OUT
## (NETWORK). GitHub keeps 14 days and nothing else keeps any, so the scheduled
## run lives in the private laBioSynCare/sstim-traffic repository; this target
## is for a backfill or a check by hand, using your gh login unless GH_TOKEN is set.
traffic-snapshot:
	@test -n "$(OUT)" || { echo "usage: make traffic-snapshot OUT=<data dir>" >&2; exit 2; }
	GH_TOKEN="$${GH_TOKEN:-$$(gh auth token)}" node scripts/github-traffic-snapshot.mjs --out "$(OUT)"

## Weekly adoption snapshot (NETWORK, read-only, no credentials): one JSON
## report of discovery, use and independent-adoption signals for the last
## complete UTC week, beside the week before. Without OUT it prints to stdout;
## with OUT it writes adoption-<ISO week>.json there, and running totals show
## their change since the previous report in OUT. See
## docs/ecosystem/ADOPTION_SNAPSHOT.md.
adoption-snapshot:
	node scripts/adoption-snapshot.mjs $(if $(OUT),--out "$(OUT)",)

## Post the reciprocal statements from here instead of pasting them, using the
## bot password in the gitignored docs/credentials/wikidata.md. NETWORK, opt-in,
## and a dry run unless WRITE=1.
##
## The one thing it must do that QuickStatements did for us: deduplicate.
## `wbsetclaim` adds a statement on every call, so an unguarded re-run would
## leave two identical P2888 claims on an item. Every run reads the items first
## and skips what is already there; the posting is the easy half.
##
## LIMIT=n stops after n edits, which is how a first run should be made.
wikidata-submit:
	$(PYTHON) scripts/wikidata-submit.py $(if $(WRITE),--write,) $(if $(LIMIT),--limit $(LIMIT),)

## Measure multilingual coverage per scheme and refuse to let it drift. SSTIM
## advertises four languages for its vocabulary in BARTOC and FAIRsharing; when
## first measured, 269 of 545 concepts carried all four and 276 carried English
## alone. The useful shape is that no scheme is *partially* translated, so the
## gate locks that property in, requires any new scheme to ship translated, and
## keeps the list of English-only schemes honest in both directions — a scheme
## that gets translated must leave the list. Closes the metric gap KR-16 was
## missing.
##
## It also *reports*, without gating, how much of the OWL layer carries the four
## languages: the claim is the vocabulary's, and class and property labels are
## English until translating them can be reviewed natively (GB-13).
##
## It also *reports* skos:altLabel coverage without gating it: how many aliases a
## concept deserves is an ontology decision, not this gate's. It is printed
## because nothing measured it, and four documents consequently stated that alias
## coverage was zero while fifteen aliases sat in the graph.
language-coverage:
	$(PYTHON) scripts/sstim-language-coverage.py

## Assert every profile closure is in OWL 2 DL, which is a different question
## from `make reason` and one that gate cannot answer. ROBOT loads non-strictly,
## so an undeclared annotation property is silently coerced into one and HermiT
## is handed a well-formed DL ontology — it passed for months while the
## published artifact was OWL Full with 5935 profile violations. A consumer's
## reasoner sees the profile, not our loader's repairs, and so does DBpedia
## Archivo, whose fourth star is exactly "loading this ontology into a reasoner
## has a high chance of succeeding". Checks all four closures, because a
## violation can hide in a module the Full profile includes and Kernel does not.
## The BSC framework vocabulary (ADR 0061) is checked over the Full closure it
## builds on, because that is how a consumer loads it.
validate-profile:
	@set -e; \
	tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	for profile in kernel core core-plus full; do \
		$(MANIFEST_CLI) files $$profile | tr '\n' ' ' | xargs cat > "$$tmpdir/$$profile.ttl"; \
		if ! $(ROBOT) validate-profile --input "$$tmpdir/$$profile.ttl" \
			--profile DL --output "$$tmpdir/$$profile-report.txt" \
			> "$$tmpdir/robot.log" 2>&1; then \
			echo "validate-profile: $$profile closure is NOT in OWL 2 DL" >&2; \
			sed -n '1,40p' "$$tmpdir/$$profile-report.txt" >&2; \
			exit 1; \
		fi; \
		echo "validate-profile: $$profile closure in OWL 2 DL"; \
	done; \
	cat "$$tmpdir/full.ttl" $(BSC_VOCAB) > "$$tmpdir/bsc-framework.ttl"; \
	if ! $(ROBOT) validate-profile --input "$$tmpdir/bsc-framework.ttl" \
		--profile DL --output "$$tmpdir/bsc-framework-report.txt" \
		> "$$tmpdir/robot.log" 2>&1; then \
		echo "validate-profile: the BSC framework vocabulary over Full is NOT in OWL 2 DL" >&2; \
		sed -n '1,40p' "$$tmpdir/bsc-framework-report.txt" >&2; \
		exit 1; \
	fi; \
	echo "validate-profile: BSC framework vocabulary over full in OWL 2 DL"

## Assert the repaired OWL domains infer no unintended type (KR-05). The audit's
## concern was that a domain is an inference rule, not a validation hint: a
## property typed to one class makes every subject using it a member of that
## class. The repair was union domains, which entail membership in an anonymous
## union and therefore nothing named — but only a reasoner can show that, and
## only a fixture keeps it true. Materializes class assertions with HermiT over
## the Full closure, the BSC framework vocabulary the presets use (ADR 0061) and
## every committed instance, then fails if any query returns a row.
entailment-check:
	@set -e; \
	tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	queries="$$(ls test/entailment/*.rq 2>/dev/null)"; \
	if [ -z "$$queries" ]; then echo "entailment-check: no queries found" >&2; exit 1; fi; \
	if [ $(words $(FULL_SEMANTIC_MODULES)) -eq 0 ]; then \
		echo "entailment-check: no modules — the manifest query failed, and reasoning over instances alone infers nothing and passes" >&2; \
		exit 1; \
	fi; \
	cat $(call modules,FULL_SEMANTIC_MODULES) $(BSC_VOCAB) $(INSTANCE_FILES) > "$$tmpdir/merged.ttl"; \
	$(ROBOT) reason --input "$$tmpdir/merged.ttl" --reasoner $(REASONER) \
		--axiom-generators "ClassAssertion" --output "$$tmpdir/reasoned.owl" > "$$tmpdir/robot.log" 2>&1 \
		|| { cat "$$tmpdir/robot.log"; exit 1; }; \
	failed=0; count=0; \
	for q in $$queries; do \
		$(ROBOT) query --input "$$tmpdir/reasoned.owl" --query "$$q" "$$tmpdir/out.csv" > /dev/null 2>&1; \
		rows=$$(($$(wc -l < "$$tmpdir/out.csv") - 1)); \
		count=$$((count + 1)); \
		if [ "$$rows" -gt 0 ]; then \
			echo "entailment-check: FAILED $$(basename $$q) — $$rows unintended entailment(s)" >&2; \
			cat "$$tmpdir/out.csv" >&2; \
			failed=1; \
		fi; \
	done; \
	[ "$$failed" -eq 0 ] || exit 1; \
	echo "entailment-check: passed ($$count queries, no unintended type inferred)"

## Run all SHACL validations
shacl: shacl-core shacl-full shacl-modules shacl-instances shacl-instances-released shacl-private-ecosystem shacl-session-negative shacl-session-projection shacl-public-claim-gate shacl-adr-0061 shacl-gb-02 shacl-coverage

## Run ROBOT OWL DL consistency over the merged ontology term-space modules
reason:
	@set -e; \
	tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	cat $(call modules,FULL_SEMANTIC_MODULES) > "$$tmpdir/sstim-full.ttl"; \
	if ! $(ROBOT) reason --input "$$tmpdir/sstim-full.ttl" \
		--reasoner $(REASONER) --output "$$tmpdir/sstim-reasoned.owl" \
		> "$$tmpdir/robot.log" 2>&1; then \
		cat "$$tmpdir/robot.log"; \
		exit 1; \
	fi; \
	cat "$$tmpdir/robot.log"; \
	if grep -Eq 'ERROR org\.obolibrary\.robot\.IOHelper|could not be parsed' "$$tmpdir/robot.log"; then \
		echo "reason: ROBOT discarded input triples" >&2; \
		exit 1; \
	fi; \
	echo "reason: ROBOT $(REASONER) consistency check passed ($(words $(FULL_SEMANTIC_MODULES)) semantic modules)"

## Prove the OWL disjointness ADR 0068 asserts, in both directions: HermiT
## must reject a process typed neurostimulation and self-directed, and must
## still accept one typed interventional and self-directed, the overlap ADR 0036
## kept. A rejection only counts when ROBOT reports an inconsistency.
disjointness-check:
	@set -e; \
	tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	rejected=0; accepted=0; \
	for fixture in test/fixtures/rdf/disjointness/inconsistent-*.ttl; do \
		cat $(call modules,FULL_SEMANTIC_MODULES) "$$fixture" > "$$tmpdir/merged.ttl"; \
		if $(ROBOT) reason --input "$$tmpdir/merged.ttl" --reasoner $(REASONER) > "$$tmpdir/robot.log" 2>&1; then \
			echo "disjointness-check: FAILED $$fixture was accepted; it must be inconsistent" >&2; exit 1; \
		fi; \
		grep -qi 'inconsistent' "$$tmpdir/robot.log" || { \
			cat "$$tmpdir/robot.log" >&2; \
			echo "disjointness-check: FAILED $$fixture was rejected, but not as inconsistent" >&2; exit 1; \
		}; \
		rejected=$$((rejected + 1)); \
	done; \
	for fixture in test/fixtures/rdf/disjointness/consistent-*.ttl; do \
		cat $(call modules,FULL_SEMANTIC_MODULES) "$$fixture" > "$$tmpdir/merged.ttl"; \
		$(ROBOT) reason --input "$$tmpdir/merged.ttl" --reasoner $(REASONER) > "$$tmpdir/robot.log" 2>&1 || { \
			cat "$$tmpdir/robot.log" >&2; \
			echo "disjointness-check: FAILED $$fixture must stay consistent" >&2; exit 1; \
		}; \
		accepted=$$((accepted + 1)); \
	done; \
	[ "$$rejected" -gt 0 ] && [ "$$accepted" -gt 0 ] || { echo "disjointness-check: no fixtures found" >&2; exit 1; }; \
	echo "disjointness-check: passed ($$rejected inconsistent fixture(s) rejected, $$accepted consistent fixture(s) accepted)"

## Run ontology SPARQL sanity checks
sparql-sanity:
	node scripts/sstim-exposure-sanity.mjs

## Run repository-wide semantic integrity and competency checks
quality-audit:
	$(PYTHON) scripts/sstim-quality-audit.py

## Prove the qualified ecosystem contract in isolation and at runtime
ecosystem-contract:
	@set -e; \
	if [ "$(PYSHACL)" = "pyshacl" ]; then \
		$(PYTHON) scripts/sstim-ecosystem-contract.py $(SHACL_WORKERS_ARG) $(PUBLIC_ECOSYSTEM_ARG) $(PRIVATE_LEDGER_ARG); \
	else \
		wrapper_dir="$$(mktemp -d)"; \
		trap 'rm -rf "$$wrapper_dir"' EXIT; \
		printf '%s\n' '#!/bin/sh' 'exec $(PYSHACL) "$$@"' > "$$wrapper_dir/pyshacl"; \
		chmod +x "$$wrapper_dir/pyshacl"; \
		PATH="$$wrapper_dir:$$PATH" $(PYTHON) scripts/sstim-ecosystem-contract.py --pyshacl-cli $(SHACL_WORKERS_ARG) $(PUBLIC_ECOSYSTEM_ARG) $(PRIVATE_LEDGER_ARG); \
	fi
	$(PYTHON) scripts/sstim-ecosystem-stage.test.py
	npx vitest run src/rdf/ecosystem-contract.test.mjs

## Validate and activate an external live ecosystem aggregate, private ledger first
ecosystem-publish:
	$(PYTHON) scripts/sstim-ecosystem-publish.py $(PUBLIC_ECOSYSTEM_ARG) $(PRIVATE_LEDGER_ARG) $(if $(DRY_RUN),--dry-run,)

## Freeze the current ontology as an immutable versioned snapshot
## (version defaults to owl:versionInfo in sstim-core.ttl; override: make snapshot VERSION=0.2.0)
## Existing snapshots are protected; overwrite an unpublished one with FORCE=1.
snapshot:
	node scripts/snapshot-ontology.mjs $(VERSION) $(if $(FORCE),--force,) $(if $(RELEASE_DATE),--release-date=$(RELEASE_DATE),)

## Run Vitest, then the locate-iri tests
test:
	npm test
	$(PYTHON) scripts/locate-iri.test.py

## Measure the audio engines in a real browser (BROWSER=chrome|firefox|all, JSON=path)
audio-verify:
	node scripts/audio-verify/run.mjs --browser $(or $(BROWSER),chrome) $(if $(JSON),--json $(JSON),)

## Gate P0-B: the native session bundle validates, its RDF projection accounts
## for every field, only synthetic/public-safe bundles are committed, and the
## round trip preserves ids, event order and hashes. Prints the SSTIM terms the
## projection still needs (`--terms` for the fields wanting each one). SHACL
## conformance of the projected graphs runs beside its producer, under `make test`.
session-contract:
	node scripts/session-contract.mjs

## Assert the SSTIM preset schema, the SHACL shapes and the parameter ranges
## agree, and that each rule is load-bearing (KR-07, ADR 0051). Covers the
## cross-field rules JSON Schema cannot express — beat frequency, pulse rate,
## breath reference, level rationale — which are the application-validation leg.
preset-contract:
	$(PYTHON) scripts/preset-contract.py

## Hold the adopter starter set in examples/ to the profile each file declares.
## These are the files a stranger copies before reading anything else, so their
## header comments are load-bearing: each is validated against its own profile's
## shapes, checked to use nothing outside that profile's closure (SHACL is
## silent about a predicate it has never heard of), and refused if it mints an
## IRI under https://w3id.org/sstim. Three negative fixtures prove the checks
## still reject. See docs/ADOPTING_SSTIM.md.
examples-check:
	$(PYTHON) scripts/examples-check.py

## Test the `sstim` Python client in packages/sstim, its session builder, and
## the tool examples in examples/tools that use it. Offline: it resolves frozen
## manifests and the live one from this checkout, so a failure always means the
## code, never the network. The client reads profile closures
## from manifest.json, so a manifest change that would break every adopter's
## install fails here rather than after publication.
sstim-package:
	PYTHONPATH=packages/sstim/src:$$PYTHONPATH $(PYTHON) packages/sstim/tests/test_sstim.py
	PYTHONPATH=packages/sstim/src:$$PYTHONPATH $(PYTHON) packages/sstim/tests/test_session.py
	PYTHONPATH=packages/sstim/src:$$PYTHONPATH $(PYTHON) packages/sstim/tests/test_stimulus.py
	PYTHONPATH=packages/sstim/src:$$PYTHONPATH $(PYTHON) packages/sstim/tests/test_terms.py
	PYTHONPATH=packages/sstim/src:$$PYTHONPATH $(PYTHON) packages/sstim/tests/test_cookbook.py
	PYTHONPATH=packages/sstim/src:$$PYTHONPATH $(PYTHON) packages/sstim/tests/test_context.py
	PYTHONPATH=packages/sstim/src:$$PYTHONPATH $(PYTHON) -m unittest discover -s examples/tools/psychopy-tone-log -p 'test_*.py'

## Build the `sstim` wheel and sdist into dist/python/ (artifact only, never
## committed). --no-isolation because the flake already pins the build backend;
## an isolated build would silently fetch an unpinned one from PyPI.
sstim-package-build:
	$(PYTHON) -m build --no-isolation --outdir dist/python packages/sstim
	@echo "sstim-package-build: wrote dist/python; inspect before any publish"

## Answer "does SSTIM define this IRI, and where?" across all five places it
## could live -- live modules, committed instances, frozen snapshots, and the
## external live ecosystem store a repository grep structurally cannot see.
## Reports INCOMPLETE rather than "absent" when the live store is unreachable,
## and a name found only in comments or text as mentioned, not defined.
##   make locate IRI=sstim:composedOfTrack
locate:
	$(PYTHON) scripts/locate-iri.py $(IRI) $(if $(OFFLINE),--offline,)

## Regenerate the SSTIM term index: every class, property and concept with its
## module and definition, in one greppable file. Grep it before concluding that
## SSTIM lacks a term.
term-index:
	$(PYTHON) scripts/generate-term-index.py

## Fail if the committed term index no longer matches the modules.
term-index-check:
	$(PYTHON) scripts/generate-term-index.py --check

## Regenerate codemeta.json from CITATION.cff, void.ttl and the canonical link
## module. Software registries and harvesters read CodeMeta and will not parse
## CITATION.cff; deriving it keeps the two from disagreeing.
codemeta:
	node scripts/gen-codemeta.mjs

## Fail if the committed codemeta.json no longer matches its sources.
codemeta-check:
	node scripts/gen-codemeta.mjs --check

## Deposit a tagged release into the existing Zenodo record, preserving the
## concept DOI across the repository move. Dry run by default; pass PUBLISH=1
## with ZENODO_TOKEN set to execute. See scripts/zenodo-deposit.mjs.
zenodo-deposit:
	node scripts/zenodo-deposit.mjs $(if $(VERSION),--version $(VERSION),) $(if $(PUBLISH),--publish,)

## Push .zenodo.json onto the already published record: title, description,
## creators and contributors (organisations as organisations), free-text
## keywords, controlled-vocabulary subjects, related
## identifiers, the three licences, the software custom fields, and inclusion
## requests for the named communities. The DOI does not change and no new
## version appears. Dry run by default; pass PUBLISH=1 with ZENODO_TOKEN set to
## execute. Run it whenever .zenodo.json changes without a release (which is how
## the record went on saying "BSC Lab" after the rename) and after every
## release, because a deposit cannot carry the licences, the custom fields or
## an organisation.
zenodo-sync:
	node scripts/zenodo-sync.mjs $(if $(RECORD),--record $(RECORD),) $(if $(PUBLISH),--publish,)

## Assert the ADR index matches the ADR files: every file has a row, every row a
## file, statuses agree, and a superseded decision is marked superseded so the
## index never recommends one that no longer holds.
adr-index:
	$(PYTHON) scripts/check-adr-index.py

## Every published class, property and concept must define itself, and the
## definition must not merely restate the label. Directed after all 17 frequency
## bands were found carrying a scope note and no skos:definition.
definition-coverage:
	$(PYTHON) scripts/sstim-definition-coverage.py

## Assert the ADR 0052 signal layer is present, that widening hzMin/hzMax left
## bands untouched, and that its four constraints reject what they claim to.
signal-layer:
	$(PYTHON) scripts/check-signal-layer.py

## Assert the ADR 0063/0064 protocol layer is declared, that the nine published
## protocols use it and each cites its paper, and that every rule it adds
## rejects a fixture built to break it.
protocol-layer:
	$(PYTHON) scripts/check-protocol-layer.py

## Verify generated JSON-LD and RDF/XML round-trip to the source graphs
export-check:
	@tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	$(PYTHON) scripts/export-ontology.py "$$tmpdir"

## Rehearse export-records against the committed instances, the record
## documents the build generates and the context it publishes, in a temporary
## directory, so a record the deploy step could not serialize fails here.
export-records-check:
	$(PYTHON) scripts/export-records.py --check

## Verify the published context.jsonld round-trips every top-level and instance
## document without triple loss (RDF-02, 2026-07-24 audit) — distinct from
## export-check, which uses RDFLib's own generated context, not context.jsonld.
context-roundtrip:
	$(PYTHON) scripts/context-roundtrip-check.py

## Verify every recorded static/ontology/<version>/ snapshot still matches its
## checksum ledger (RDF-12, 2026-07-24 audit): catches silent drift in an
## already-published, supposedly-immutable snapshot.
verify-snapshots:
	node scripts/verify-snapshot-checksums.mjs

## Validate the canonical module/profile bill of materials and source digests
manifest-check:
	$(PYTHON) scripts/validate-sstim-manifest-schema.py
	$(MANIFEST_CLI) check
	npx vitest run scripts/sstim-manifest.test.mjs

## Prove unique public-resource sources and honest direct dct:requires edges
module-boundaries:
	$(PYTHON) scripts/check-sstim-module-boundaries.py

## Execute the weak Core profile SHACL/fixture/competency-query contract
core-profile-contract:
	$(PYTHON) scripts/sstim-core-profile-contract.py

## Prove Full preserves frozen 0.12 semantics outside recorded migrations
full-equivalence:
	$(PYTHON) scripts/check-sstim-full-equivalence.py

## Check the w3id route contract four ways. First, that the committed .htaccess
## snapshot-route region still matches the frozen snapshots on disk: the unit
## test only regenerates the region in memory, so without this a release that
## forgets `--write` would silently ship without persistent routes for the new
## version. Second, that every /ontology/ redirect target is an artifact this
## repository actually publishes, so a renamed module or a dropped export flag
## cannot turn a persistent identifier into a 404. Third, clone those exact
## production rules in memory and prove the proposed W3C Pages locations change
## targets only; the production registry file remains untouched. Fourth, that
## every committed record resolves by its family pattern to a document that
## describes it, that no name which is not a record reaches a published file,
## and that every SSTIM identifier in committed RDF resolves or is unrouted on
## purpose (ADR 0065).
w3id-routes:
	node scripts/sstim-w3id-snapshot-routes.mjs --check
	node scripts/check-w3id-route-targets.mjs
	node scripts/w3id-staged-routes.mjs --check
	node scripts/check-w3id-record-routes.mjs

## Ask w3id.org itself: every route family redirects as this repository's copy of
## the rules says, and every target is served. Needs the network, so it runs
## weekly (.github/workflows/w3id-live-check.yml) and by hand, never in `validate`.
w3id-live:
	node scripts/w3id-live-check.mjs

## Every link into SSTIM's own repository names w3c-cg/sstim and an immutable
## ref that holds its path, never a branch or the legacy repository (GB-08).
## Needs the release tags, which CI fetches; it fails rather than guess without.
source-links:
	node scripts/source-links.mjs

## The 0.19.0 migration guide's term tables are what the release deprecates:
## generated from the ontology, compared against the frozen 0.19.0 once it exists.
migration-guide-check:
	$(PYTHON) scripts/generate-migration-guide.py 0.18.0 0.19.0 --check

## Rehearse the next release against the current sources without cutting one.
## Cutting 0.13.0 was blocked three times by gates that had been wrong for weeks
## and could only be found by pretending to release; nothing did that between
## releases. Cheap half only: manifest preparation, its JSON Schema, and the
## snapshot routes. SHACL and reasoning are covered on the live sources above.
release-dryrun:
	node scripts/release-dryrun.mjs

## Run the current ontology validation suite
## Record that the full suite passed, against which commit and which tree.
## `make validate` runs ~18 minutes, so the expensive mistake is re-running it
## on a tree that has not changed — and the dangerous one is trusting a stamp
## from a tree that has. The tree hash is what distinguishes them.
##
## It must be the WORKING tree, not HEAD's. The first version of this wrote
## `git stash create >/dev/null; git rev-parse HEAD^{tree}`, which discards the
## stash commit and hashes HEAD regardless — so an uncommitted edit to a
## protected ontology module stamped identically to a clean checkout, and
## validate-status answered "no need to re-run" on a tree the suite had never
## seen. That is precisely the failure the stamp exists to prevent, and it was
## live while the pending session-module edit sat in the tree.
##
## Hash what the gates can actually read: tracked working-tree content plus all
## non-ignored untracked files. `git stash create` omitted the latter, which let
## a validation stamp claim an untested new script or ledger was covered.
TREE_HASH = $(PYTHON) scripts/working-tree-hash.py
.PHONY: validate-status

## When did the full suite last pass, and is this tree still the one it passed on?
validate-status:
	@if [ ! -f .validation.log ]; then echo "validate-status: never recorded"; exit 0; fi
	@last="$$(tail -1 .validation.log)"; \
	echo "last passing run: $$last"; \
	stamped="$$(echo "$$last" | sed -n 's/.*tree=\([0-9a-f]*\).*/\1/p')"; \
	if ! printf '%s\n' "$$stamped" | grep -Eq '^[0-9a-f]{64}$$'; then \
		echo "validate-status: recorded tree hash is missing or malformed" >&2; \
		exit 1; \
	fi; \
	if ! current="$$($(TREE_HASH))"; then \
		echo "validate-status: could not hash the current working tree" >&2; \
		exit 1; \
	fi; \
	if ! printf '%s\n' "$$current" | grep -Eq '^[0-9a-f]{64}$$'; then \
		echo "validate-status: current tree hash is malformed" >&2; \
		exit 1; \
	fi; \
	if [ "$$stamped" = "$$current" ]; then \
		echo "validate-status: this tree is the one that passed — no need to re-run"; \
	else \
		echo "validate-status: the tree has changed since; re-run make validate"; \
	fi

## Gates that operate on the mutable/release-prepared source set and do not
## require `void.ttl`'s selected frozen directory to exist yet. This explicit
## phase is used after release-prepare and before `make snapshot`; the complete
## `validate` target remains the post-snapshot gate.
RELEASE_SOURCE_VALIDATION_TARGETS := manifest-check module-boundaries source-links core-profile-contract full-equivalence shacl entailment-check validate-profile band-scope-notes ecosystem-contract reason disjointness-check sparql-sanity export-check context-roundtrip session-contract preset-contract examples-check sstim-package term-index-check migration-guide-check codemeta-check adr-index definition-coverage language-coverage hed-crosswalk hed-bundle-check hed-roundtrip signal-layer protocol-layer release-dryrun bioportal-ledger-check bioportal-metadata-test

validate-release-source: $(RELEASE_SOURCE_VALIDATION_TARGETS)
	@echo "validate-release-source: release-prepared semantic sources passed; snapshot-dependent gates remain"

## Generic validation deliberately does not rebuild an already-frozen
## BioPortal distribution. The required RDF workflow runs the two-build
## reproducibility gate only when its actual inputs changed; Pages restores or
## builds one exact ledger-bound artifact and verifies it independently.
validate: $(RELEASE_SOURCE_VALIDATION_TARGETS) quality-audit verify-snapshots publish-releases-check export-records-check w3id-routes truth-audit
	@tree="$$($(TREE_HASH))" || { \
		echo "validate: could not hash the passing working tree" >&2; \
		exit 1; \
	}; \
	if ! printf '%s\n' "$$tree" | grep -Eq '^[0-9a-f]{64}$$'; then \
		echo "validate: working-tree hash is malformed" >&2; \
		exit 1; \
	fi; \
	printf '%s  commit=%s  tree=%s  suite=passed\n' \
		"$$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
		"$$(git rev-parse --short HEAD 2>/dev/null || echo none)" \
		"$$tree" \
		>> .validation.log
	@echo "validate: all prerequisites passed; recorded exact working tree in .validation.log"

## Generate JSON-LD + RDF/XML serializations of the ontology modules
## (default into dist/ontology/ beside the Turtle masters; override EXPORT_DIR=)
export:
	$(PYTHON) scripts/export-ontology.py $(EXPORT_DIR)

## Give every committed record's Turtle in the built site a JSON-LD copy beside
## it, compacted with context.jsonld and verified isomorphic, so a record
## identifier can negotiate application/ld+json (ADR 0065). Run after the site
## build, which generates the record documents. Deploy artifact only.
export-records:
	$(PYTHON) scripts/export-records.py $(EXPORT_DIR)

## Publish the newest frozen release at the stable path https://w3id.org/sstim
## resolves to, in all three serializations (ADR 0055). Deploy artifact only,
## never committed: deriving it every build is what stops latest/ drifting from
## the snapshot it claims to be. Override EXPORT_DIR= to point at another dist.
publish-latest:
	node scripts/publish-latest-ontology.mjs $(EXPORT_DIR)
	$(PYTHON) scripts/export-ontology.py $(EXPORT_DIR)/latest --source-dir $(EXPORT_DIR)/latest
	node scripts/publish-latest-ontology.mjs $(EXPORT_DIR) --verify

## Give every frozen release's version IRI document its JSON-LD and RDF/XML in
## the deployed site, verified isomorphic, and prove the frozen Turtle beside it
## unchanged (GB-09). Deploy artifact only, never committed, like latest/.
publish-releases:
	$(PYTHON) scripts/publish-release-serializations.py $(EXPORT_DIR)

## Rehearse publish-releases against a temporary copy of the frozen releases, so
## a release the deploy step could not serialize fails here rather than on Pages.
publish-releases-check:
	@tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	for dir in static/ontology/[0-9]*.[0-9]*.[0-9]*; do cp -R "$$dir" "$$tmpdir"/; done; \
	$(PYTHON) scripts/publish-release-serializations.py "$$tmpdir"

## Merge the manifest-defined Full semantic profile (excluding SHACL shapes)
## into one RDF/XML OWL file for BioPortal ingest.
## Generated into dist/ (deploy artifact only), never committed; override BIOPORTAL_OUT=.
##
## The raw ROBOT merge is byte-reproducible. The metadata collapse must preserve
## that property because BioPortal compares raw-file MD5 values, not RDF graph
## equivalence. The fail-closed resolver supplies the frozen Kernel and exact
## manifest Full closure; no missing selector can degrade into live sources.
## `bioportal-bundle` is permanently ledger-strict. The separately named
## candidate target only accepts a version absent from the append-only ledger.
bioportal-bundle bioportal-bundle-candidate:
	@set -e; \
	$(BIOPORTAL_CONTEXT); \
	mkdir -p $(dir $(BIOPORTAL_OUT)); \
	tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	if [ "$(BIOPORTAL_MODULE_COUNT)" -le 0 ]; then \
		echo "bioportal-bundle: frozen Full profile resolved no modules" >&2; \
		exit 1; \
	fi; \
	$(BIOPORTAL_CONTEXT) --write-source "$$tmpdir/sstim-full.ttl"; \
	version_iri="https://w3id.org/sstim/$(BIOPORTAL_RELEASE)"; \
	if ! $(ROBOT) merge --input "$$tmpdir/sstim-full.ttl" \
		annotate --ontology-iri https://w3id.org/sstim --version-iri "$$version_iri" \
		--output "$(BIOPORTAL_OUT)" > "$$tmpdir/robot.log" 2>&1; then \
		cat "$$tmpdir/robot.log"; \
		exit 1; \
	fi; \
	cat "$$tmpdir/robot.log"; \
	if grep -Eq 'ERROR org\.obolibrary\.robot\.IOHelper|could not be parsed' "$$tmpdir/robot.log"; then \
		echo "bioportal-bundle: ROBOT discarded input triples" >&2; \
		exit 1; \
	fi; \
	test -s "$(BIOPORTAL_OUT)"; \
	if [ "$@" = "bioportal-bundle-candidate" ]; then \
		$(PYTHON) scripts/collapse-bundle-metadata.py "$(BIOPORTAL_OUT)" "$(BIOPORTAL_KERNEL)" \
			--ledger "$(BIOPORTAL_INTEGRITY_LEDGER)" \
			--source-closure-sha256 "$(BIOPORTAL_SOURCE_CLOSURE)" \
			--propose-ledger-entry > "$$tmpdir/proposal.json"; \
	else \
		$(PYTHON) scripts/collapse-bundle-metadata.py "$(BIOPORTAL_OUT)" "$(BIOPORTAL_KERNEL)" \
			--ledger "$(BIOPORTAL_INTEGRITY_LEDGER)" \
			--source-closure-sha256 "$(BIOPORTAL_SOURCE_CLOSURE)"; \
	fi; \
	if ! $(ROBOT) diff --left "$$tmpdir/sstim-full.ttl" --right "$(BIOPORTAL_OUT)" \
		--format plain --output "$$tmpdir/closure.diff" > "$$tmpdir/diff.log" 2>&1; then \
		cat "$$tmpdir/diff.log"; \
		exit 1; \
	fi; \
	if grep -Eq 'ERROR org\.|could not be parsed|Entity not properly recognized' "$$tmpdir/diff.log"; then \
		cat "$$tmpdir/diff.log"; \
		echo "bioportal-bundle: OWL-aware source-closure diff was incomplete" >&2; \
		exit 1; \
	fi; \
	$(PYTHON) scripts/verify-bioportal-closure.py "$$tmpdir/closure.diff" "$(BIOPORTAL_RELEASE)" "$$tmpdir/sstim-full.ttl"; \
	if [ "$@" = "bioportal-bundle-candidate" ]; then cat "$$tmpdir/proposal.json"; fi; \
	if ! grep -q "versionIRI" "$(BIOPORTAL_OUT)"; then \
		echo "bioportal-bundle: the bundle carries no owl:versionIRI" >&2; \
		exit 1; \
	fi; \
	if grep -q "$(BIOPORTAL_RELEASE)-dev\|-dev</owl:versionInfo>" "$(BIOPORTAL_OUT)"; then \
		echo "bioportal-bundle: a development line reached the artifact registries pull" >&2; \
		exit 1; \
	fi; \
	echo "bioportal-bundle: wrote $(BIOPORTAL_OUT) from $(BIOPORTAL_MODULE_COUNT) frozen $(BIOPORTAL_RELEASE) modules at $$version_iri"

## Verify a generated or exactly cached bundle without rebuilding it.
bioportal-bundle-verify:
	$(BIOPORTAL_CONTEXT)
	@test -s "$(BIOPORTAL_OUT)"
	$(PYTHON) scripts/collapse-bundle-metadata.py "$(BIOPORTAL_OUT)" "$(BIOPORTAL_KERNEL)" --check-only --ledger "$(BIOPORTAL_INTEGRITY_LEDGER)" --source-closure-sha256 "$(BIOPORTAL_SOURCE_CLOSURE)"

## Validate ledger structure and its immutable first-parent history anchors.
bioportal-ledger-check:
	$(PYTHON) scripts/check-bioportal-release-integrity.py

## Exercise deterministic metadata collapse without the full ROBOT merge.
bioportal-metadata-test:
	$(PYTHON) scripts/collapse-bundle-metadata.test.py
	$(PYTHON) scripts/bioportal-guards.test.py

## A semantic-equivalence test would miss the production failure this guards:
## BioPortal creates a new submission when raw bytes change. Build twice in
## independent temporary paths and require exact identity.
bioportal-reproducible:
	@set -e; \
	tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	$(MAKE) --no-print-directory bioportal-bundle BIOPORTAL_OUT="$$tmpdir/first.owl"; \
	$(MAKE) --no-print-directory bioportal-bundle BIOPORTAL_OUT="$$tmpdir/second.owl"; \
	if ! cmp -s "$$tmpdir/first.owl" "$$tmpdir/second.owl"; then \
		echo "bioportal-reproducible: identical frozen inputs produced different bytes" >&2; \
		sha256sum "$$tmpdir/first.owl" "$$tmpdir/second.owl" >&2; \
		exit 1; \
	fi; \
	echo "bioportal-reproducible: byte-identical ($$(wc -c < "$$tmpdir/first.owl") bytes)"

## Generate WIDOCO HTML reference documentation from the Full semantic profile
## (default into dist/ontology/docs/ for the Pages artifact; override DOCS_DIR=).
## Output is generated, never committed — /ontology/docs/ belongs to the docs,
## the app keeps the site root.
ontology-docs:
	@set -e; \
	tmpdir="$$(mktemp -d)"; \
	trap 'rm -rf "$$tmpdir"' EXIT; \
	cat $(call modules,FULL_SEMANTIC_MODULES) > "$$tmpdir/sstim-full.ttl"; \
	if ! $(ROBOT) merge --input "$$tmpdir/sstim-full.ttl" \
		annotate --ontology-iri https://w3id.org/sstim \
		--output "$$tmpdir/sstim-full.owl" > "$$tmpdir/robot.log" 2>&1; then \
		cat "$$tmpdir/robot.log"; \
		exit 1; \
	fi; \
	cat "$$tmpdir/robot.log"; \
	if grep -Eq 'ERROR org\.obolibrary\.robot\.IOHelper|could not be parsed' "$$tmpdir/robot.log"; then \
		echo "ontology-docs: ROBOT discarded input triples" >&2; \
		exit 1; \
	fi; \
	$(WIDOCO) -ontFile "$$tmpdir/sstim-full.owl" -outFolder $(DOCS_DIR) \
		-confFile $(WIDOCO_CONF) -getOntologyMetadata \
		-rewriteAll -lang en -uniteSections -noPlaceHolderText; \
	cp $(DOCS_DIR)/index-en.html $(DOCS_DIR)/index.html; \
	node scripts/fix-widoco-links.mjs \
		$(DOCS_DIR)/index-en.html $(DOCS_DIR)/index.html

## Generate pyLODE SKOS docs for the vocabulary module (vocpub profile).
## WIDOCO is OWL-centric; this documents the SKOS concept schemes.
## Self-contained HTML into dist/ontology/docs/vocab/ (artifact only, never
## committed); override VOCAB_DOCS_DIR=.
vocab-docs:
	@mkdir -p $(VOCAB_DOCS_DIR)
	$(PYLODE) -i $(VOCAB) -p vocpub -c true -o $(VOCAB_DOCS_DIR)/index.html
	@echo "vocab-docs: wrote $(VOCAB_DOCS_DIR)/index.html"

## Recompile the hand-written WASM oscillator kernel (bsc-osc.wat -> .wasm)
wasm:
	$(WAT2WASM) $(WASM_WAT) -o $(WASM_OUT)
	@echo "wasm: rebuilt $(WASM_OUT) — commit the regenerated artifact"

help:
	@echo "Available targets:"
	@echo "  make build            Build the production bundle"
	@echo "  make truth-audit      Assert the docs match the repository (versions, counts, claims)"
	@echo "  make verify-deploy    Assert DEPLOY_URL serves COMMIT (default: git HEAD)"
	@echo "  make push             Push this branch and its tags to $(GIT_REMOTES), then verify each"
	@echo "  make session-conformance Package a session on instance A, verify it on instance B"
	@echo "  make check            Run SvelteKit sync and static checks"
	@echo "  make deploy-firestore-rules Deploy firestore.rules to $(FIREBASE_PROJECT)"
	@echo "  make firestore-rules-test Run the annotation rules under the Firestore emulator"
	@echo "  make dev              Start the local Vite dev server on $(DEV_HOST):$(DEV_PORT)"
	@echo "  make preview          Build and preview on $(PREVIEW_HOST):$(PREVIEW_PORT)"
	@echo "  make test             Run Vitest"
	@echo "  make audio-verify     Measure the audio engines in a browser (BROWSER=chrome|firefox|all)"
	@echo "  make alignment-verify Dereference every external mapping at its own authority (network)"
	@echo "  make wikidata-statements Emit the QuickStatements batch that makes Wikidata cite SSTIM"
	@echo "  make wikidata-inbound Count the mapped Wikidata items that reference an SSTIM IRI (network)"
	@echo "  make traffic-snapshot OUT=dir Save the 14 days of GitHub traffic GitHub keeps (network)"
	@echo "  make adoption-snapshot [OUT=dir] Weekly adoption report as JSON, read-only (network)"
	@echo "  make wikidata-submit  Post the reciprocal statements (dry run unless WRITE=1)"
	@echo "  make validate         Run the current ontology validation suite"
	@echo "  make validate-release-source Validate release-prepared sources before snapshot creation"
	@echo "  make manifest-check   Validate the module/profile manifest, inventory, and digests"
	@echo "  make module-boundaries Prove unique resource sources and honest direct dependencies"
	@echo "  make core-profile-contract Validate Core shapes, fixture, and competency queries"
	@echo "  make full-equivalence Prove Full compatibility outside recorded migrations"
	@echo "  make export           Write JSON-LD + RDF/XML exports to $(EXPORT_DIR) (EXPORT_DIR=)"
	@echo "  make export-check     Verify generated serializations round-trip isomorphically"
	@echo "  make export-records   Write each built record's JSON-LD beside its Turtle in $(EXPORT_DIR)"
	@echo "  make export-records-check Rehearse export-records in a temporary directory"
	@echo "  make publish-latest   Publish the newest release at latest/ in all three formats"
	@echo "  make context-roundtrip Verify context.jsonld round-trips every ontology + instance document"
	@echo "  make verify-snapshots Verify recorded ontology snapshots match their checksum ledger"
	@echo "  make w3id-routes      Verify w3id routes: snapshots current, targets published, every committed record resolves"
	@echo "  make w3id-live        Ask w3id.org itself whether every route still follows those rules (network)"
	@echo "  make release-dryrun   Rehearse the next release without cutting one"
	@echo "  make ontology-docs    Generate WIDOCO HTML docs into $(DOCS_DIR) (DOCS_DIR=)"
	@echo "  make vocab-docs       Generate pyLODE SKOS docs into $(VOCAB_DOCS_DIR)"
	@echo "  make bioportal-bundle Merge term modules into $(BIOPORTAL_OUT) for BioPortal"
	@echo "  make bioportal-bundle-candidate Build and print a new release integrity proposal"
	@echo "  make bioportal-bundle-verify Verify an existing/cached BioPortal artifact without ROBOT merge"
	@echo "  make bioportal-ledger-check Enforce strict append-only release integrity records"
	@echo "  make bioportal-reproducible Build the BioPortal bundle twice and require identical bytes"
	@echo "  make wasm             Recompile $(WASM_OUT) from $(WASM_WAT)"
	@echo "  make shacl            Run all SHACL validations"
	@echo "  make reason           Run ROBOT OWL DL consistency over ontology modules (REASONER=)"
	@echo "  make disjointness-check  HermiT rejects and accepts the ADR 0068 disjointness fixtures"
	@echo "  make shacl-core       Validate the Core profile closure against Core shapes"
	@echo "  make shacl-full       Validate the Full semantic closure against the Full shapes"
	@echo "  make shacl-modules    Validate the merged term-module ontology set"
	@echo "  make shacl-instances  Validate static/ontology/instances/**/*.ttl (skipped if empty)"
	@echo "  make shacl-instances-released Validate the same records against the newest released shapes"
	@echo "  make shacl-coverage   Fail on a property or instance no SSTIM shape covers (GB-02)"
	@echo "  make ecosystem-contract Validate ecosystem fixtures or an external candidate (PUBLIC_ECOSYSTEM=/external/public.ttl, PRIVATE_LEDGER=/external/audit.ttl, SHACL_WORKERS=N)"
	@echo "  make ecosystem-publish Validate and publish an external aggregate (PUBLIC_ECOSYSTEM=, PRIVATE_LEDGER=, DRY_RUN=1)"
	@echo "  make quality-audit    Run semantic integrity and competency thresholds"
	@echo "  make sparql-sanity    Run ontology SPARQL sanity checks"
	@echo "  make snapshot         Freeze ontology as static/ontology/<version>/ (VERSION=, FORCE=1, RELEASE_DATE=YYYY-MM-DD)"
