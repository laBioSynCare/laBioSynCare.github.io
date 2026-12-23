# Security Policy

SSTIM Workbench is a client-side research workbench. It has no application server of its
own, and a default deployment requires no accounts and no cloud services. That
shape removes whole classes of risk, but it does not remove all of them — and the
project handles two things that deserve care: **personal reflective records** and
**rhythmic audiovisual stimulation**.

The project also runs one public service, separate from the Workbench: the
read-only [hosted MCP endpoint](#the-hosted-mcp-endpoint).

---

## Reporting a vulnerability

Email **renato.fabbri@gmail.com** with `SECURITY` in the subject. Please include
what you found, how to reproduce it, and the affected version or commit.

Please do **not** open a public issue for anything that exposes user data or
enables a safety bypass.

Expect an acknowledgement within seven days. There is no bug bounty; this is an
unfunded open project maintained by one person with collaborators.

## Supported versions

| Version | Supported |
|---|---|
| `main` | Yes |
| Latest tagged SSTIM release | Yes, for ontology and data-integrity issues |
| Older tagged releases | No — snapshots are immutable by design (ADR 0020) |

Released ontology snapshots are **never** modified after publication. A defect in a
released snapshot is corrected in a subsequent release, not retroactively.

---

## Data boundaries

The distinction the project treats as security-relevant, not merely architectural:

| Class | Where it lives | Leaves the browser? |
|---|---|---|
| Authoritative ontology and public reference data | Static assets, default RDF graph | Already public |
| Annotations | Per-user **named graphs**, never the default graph (ADR 0003) | Only to Firestore when Firebase is configured |
| Logbook entries and personal notes | Local, or the user's own cloud records | Never syndicated or federated by default (ADR 0008) |
| Patch drafts | Local; Firestore for signed-in users | Only with the user's account |

Annotations are separated from authoritative data at the triple level. This is
enforced in `src/rdf/annotations/AnnotationStore.js` and must not be "simplified"
away — merging user contributions into the default graph would silently destroy the
boundary.

## Authentication identifiers

**RDF exports never carry the Firebase authentication ID.** `AnnotationStore`
substitutes a pseudonymous agent identifier, so exported graphs are attributable
across exports without being linkable to an authentication account.

If you add a new export path, preserve this. An export that leaks an auth ID is a
privacy defect, not a formatting bug.

## Secrets and configuration

- Firebase configuration comes from build-time `VITE_FIREBASE_*` environment
  variables, or from the deployment-time `runtime-config.json` beside the
  artifact, which takes precedence and lets one immutable package be repointed
  or run local-only without a rebuild. Never commit either.
- **Absence of `runtime-config.json` changes nothing**: a package built with
  credentials keeps using them. Invalid configuration degrades to local-only and
  reports why, rather than half-enabling an account system.
- A build with no `VITE_FIREBASE_*` values is valid and supported: the application
  runs with no embedded credentials and cloud features are unavailable.
- Firebase web configuration values are not secrets in the cryptographic sense, but
  Firestore security rules are the actual access control. Treat rule changes as
  security changes.
- The Workbench has no analytics, no third-party trackers, and no IP or country
  lookup.

## The hosted MCP endpoint

`https://sstim-mcp.netlify.app/mcp`
([source](services/sstim-mcp-remote/)) answers AI clients from public SSTIM
files. It has no accounts, holds no credential, exposes no tool that writes,
and cannot change the ontology. Requests are capped at 1 MB and rate-limited
per IP address.

It keeps aggregate usage counts: day, method, tool, outcome, the client
software's name for itself, a country code, speed and match bands, and the
SSTIM term an answer returned. It never stores an IP address, a user-agent
string, search text or any other tool argument
([ADR 0069](docs/decisions/0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md),
[ADR 0070](docs/decisions/0070-usage-counts-record-terms-matches-speed-and-country.md);
[privacy notice](docs/ecosystem/SSTIM_MCP_PRIVACY.md)). Anything that makes it
keep more than that, or lets a request write, is a vulnerability: report it as
above.

## Cross-origin and the service worker

The service worker returns early for any request whose origin differs from the
application's, and never calls `skipWaiting()` on its own (ADR 0009). Both
constraints are security-relevant: the first prevents the worker interposing on
authentication flows, the second prevents an update terminating a session in
progress.

## Safety-critical parameters

Photosensitivity is a genuine hazard in this domain, not a compliance checkbox.
A flash-rate cap is enforced in code and documented in
[`docs/technical/PHOTOSENSITIVITY_SAFETY.md`](docs/technical/PHOTOSENSITIVITY_SAFETY.md)
and [ADR 0011](docs/decisions/0011-sensory-field-and-flash-safety.md).

**A change that raises or bypasses a safety cap is a security-relevant change**, and
should be reported through this policy rather than opened as an ordinary pull
request. Do not weaken a cap to make a validator pass.

## Self-hosting expectations

For operators running their own instance:

- Serve over HTTPS. The service worker and several browser APIs require a secure
  context.
- The core application needs no inbound network access beyond static file serving.
- If Firebase is enabled, Firestore security rules are your access control — review
  them before exposing an instance to users.
- Back up before upgrading. `Settings → Your data` exports everything held
  locally as one versioned, checksummed file and imports it back on any instance,
  with no account; `make migrate-test` proves the round trip across two genuinely
  separate origins. Scheduling and encryption of those backups are still the
  operator's problem — see
  [`docs/technical/PORTABLE_DEPLOYMENT.md`](docs/technical/PORTABLE_DEPLOYMENT.md).

## Known gaps

Stated openly, because an operator deserves to know what has not been done:

- **No formal threat model** yet — this policy is the current substitute.
- **Boundary tests exist but are not comprehensive.** Session packages are scanned
  for Firebase API keys, the `local-device` pseudonym and uid fields on build *and*
  on parse, and `make session-conformance` re-checks the boundary cross-origin with
  a real account identifier present on the sending instance. Feeds, published
  objects and the identity seam are not yet covered.
- **No backup encryption specification.** Export produces plaintext JSON holding
  personal notes; protecting it at rest is currently the operator's responsibility.
- **No independent security audit** has been performed.
- **No isolated staging environment** for the published instance.

Progress against these is tracked in
[`docs/technical/PORTABLE_DEPLOYMENT.md`](docs/technical/PORTABLE_DEPLOYMENT.md) §4.

## Dependency advisories

`npm audit` and GitHub's Dependabot alerts are not empty. What they report, and
why each is left, as measured on 2026-12-22 (`npm audit`: 22 entries from the
first five causes below, one critical, 18 high, one moderate and two low;
Dependabot: five open alerts on `w3c-cg/sstim` and ten on the legacy origin,
whose extra five concern Firebase and SvelteKit). The first three items have a
fix to take; [`TODO.md`](TODO.md) tracks each of them.

- **Vite below 6.4.6** (critical, GHSA-p4f5-76q4-ffq7, published 2026-12-16):
  a development server that the network can reach permits remote code
  execution. It concerns `make dev`, not the built site, and `make dev` and
  `make preview` bind `127.0.0.1`. Until the update lands, do not start the
  development server with `--host 0.0.0.0` or any other network address. The
  fix is within the declared range.
- **`semver` below 7.8.6** (moderate, GHSA-rfgr-cjwv-66j6): a slow regular
  expression when parsing version ranges. It comes in through `componentsjs`,
  Comunica's engine builder, which the app does not load. The fix is within
  range and goes with Vite's.
- **`@grpc/grpc-js` below 1.13.6** (high, four entries through `firebase`).
  Firebase 13.5.0 (2026-12-09) is the first release whose Firestore depends on
  a fixed version, a major upgrade from the 12.19.0 used here. Until it is
  taken: this is Firestore's Node transport, the browser
  build uses WebChannel, Firestore's browser entry never imports it, and the
  only "grpc" strings in the built site are Firestore setting and status-code
  names. Its two advisories concern gRPC servers (`getAuthContext` and handler
  error messages), and Firestore is only ever a client.
- **`domutils` below 4.1.0** (two high and four moderate advisories, published
  2026-12-22; 13 entries through `@comunica/query-sparql-rdfjs`): deeply nested
  or very wide HTML documents exhaust CPU or the call stack. Comunica's engine
  builder depends on it for reading RDF embedded in HTML. The app loads
  Comunica's prebuilt engine for in-memory graphs, whose module list names no
  HTML parser, and a string every version of that parser contains
  (`annotation-xml`) is in no file of the site built on 2026-12-17. `npm audit`
  offers no fix yet; revisit when a Comunica release brings one.
- **SvelteKit 2.70.4** (`npm audit`: high on the kit, and low on `cookie` and,
  through the kit, on `adapter-static`; Dependabot on `w3c-cg/sstim`: one high
  and one medium). The patch releases taken on 2026-11-30 (kit 2.70.3 to
  2.70.4, `adapter-static` 3.0.10 to 3.0.11) closed three medium alerts:
  `adapter-node` and `reroute`, protocol-relative module imports during
  server-side route resolution, and the route config `adapter-static`
  generates for Vercel. What remains concerns remote functions (a form-data
  DoS, `query.batch` collisions), enhanced form submission, a `cache-control`
  header passed to `setHeaders` in a prerendered page, and `cookie`. The site
  is prerendered by `adapter-static` to GitHub Pages: no remote functions (no
  `*.remote.*` file), no server route or server hook, no enhanced form, no
  `setHeaders` call and no cookie API, so none applies. Clearing them needs
  SvelteKit 3.1.1 or later, which needs Vite 8 and
  `@sveltejs/vite-plugin-svelte` 7.
- **`zod` below 4.6.6** (high, Dependabot, in
  `services/sstim-mcp-remote/package.json`): validating oversized constrained
  collections can exhaust memory. The hosted endpoint's five tools take no
  array or other collection, requests are capped at 1 MB, and the function is
  rate-limited per IP. Moving the adapter to zod 4 (the MCP SDK accepts 3 and
  4) changes the tool definitions clients receive: the keys come out in another
  order and three input schemas lose `"additionalProperties": false`. The
  published ChatGPT and Claude plugins were built
  against the current definitions, so the upgrade goes with a plugin upload.
  The uploads of 2026-12-17 went out without it; it waits for the next one.

The two critical advisories, both in the test runner, were cleared by moving to
vitest 5, and the eight moderate ones in Comunica 3 by moving the SPARQL engine
to Comunica 5 (2026-11-01). Five `websocket-driver` advisories (one critical,
four high), published on 2026-12-01 and 2026-12-02, were cleared on 2026-12-02
by moving it from 0.7.5 to 0.8.3 inside the range `faye-websocket` 0.11.4
declares (`>=0.5.1`), a lockfile change only; Firebase 13.4.0, then the latest,
still pins `faye-websocket` 0.11.4 through `@firebase/database` 1.1.6. It came
in through `firebase`, `@firebase/database` and `faye-websocket`, the Realtime
Database's Node transport. The app imports only `firebase/app` and
`firebase/firestore`, and the built site holds none of that code, only the
package's name in Firebase's version registry, so no deployed instance was
exposed. Reaching a deployed instance through one of the above would be in
scope below.

## Scope

In scope: data-boundary violations, authentication-identifier leaks, safety-cap
bypasses, service-worker origin handling, dependency vulnerabilities that affect a
deployed instance, and defects in released ontology artefacts.

Out of scope: the separate commercial BioSynCare application, which is a different
repository with its own reporting path; and issues requiring physical access to a
user's device.
