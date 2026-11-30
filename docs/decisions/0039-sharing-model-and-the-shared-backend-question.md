# ADR 0039 — How data is shared, and why there is no shared backend

**Status:** Accepted — 2026-07-31 · **Tiers 1 and 2 shipped** (`patchLink.js`,
Patch Studio download/import, `instanceExport.js`, `sessionPackage.js`). Tiers 3
and 4 and the WebRTC channel of §5 are outstanding; per-tier status is recorded
inline below.

Records one decision seen from two sides: what "self-hosted storage" should and
should not include (gap G5 in
[`../technical/PORTABLE_DEPLOYMENT.md`](../technical/PORTABLE_DEPLOYMENT.md)),
and how people share presets, patches and annotations given that answer. They
cannot be decided separately — declining a multi-user backend is only defensible
if sharing works some other way.

## Context

The storage seam ([ADR 0038](0038-identity-providers-and-the-two-seam-adapter.md))
gave patches, annotations and profile local and Firestore implementations behind
one contract. Ten operations in total: `list`/`save`/`remove` for patches,
`add`/`update`/`remove`/`subscribeForTarget`/`listAll` for annotations,
`load`/`save` for profile. A conformance suite already defines what a new
implementation must satisfy.

That left G5 reading "no self-hosted alternative to Firebase". The phrase hides
that it is two unrelated jobs:

**(a) My own data across my devices.** Identity plus storage. No moderation, no
multi-user reads, no abuse surface.

**(b) Content other people can read.** Identity *plus* authorization, moderation
and abuse handling, because it is user-generated content published to strangers.

Firestore does both, which is why the gap looked like one item. It is not: (a) is
bounded work, (b) is a permanent obligation.

## Decision

### 1. Build (a). Decline (b).

BSC Lab will not operate a multi-user backend that hosts one person's content for
others to read. That is the same class of commitment
[ADR 0008](0008-activitypub.md) declined for federation — inboxes, moderation
queues, abuse handling, legal exposure — and the reasoning transfers unchanged.

(a) remains open as future work: a small service beside the static site, SQLite,
the ten existing operations, a bearer token from whatever the identity seam
settles on. `subscribeForTarget` takes a callback and returns an unsubscribe, so
**polling satisfies the contract** and real-time is a refinement rather than a
blocker. Acceptance is already written: it passes the conformance suite unchanged.

**Note the ordering constraint:** (a) cannot be finished before the identity
seam, because "my data" is meaningless without knowing whose. That is an argument
for doing identity next.

### 2. Sharing is publication, not a service

BSC Lab already shares: the ontology, reference presets, protocols and evidence
are static, content-negotiated, versioned, DOI-bearing files at
`w3id.org/sstim`, and nobody runs a service for them. User content travels the
same road. Four tiers, none requiring a backend:

**Tier 1 — Link.** A patch export compressed and base64url-encoded into a **URL
fragment** — `…/creator/#patch=<blob>` — shares a working patch with no
infrastructure and no storage whatsoever, because fragments are never sent to a
server. Paste into chat; the recipient opens it.

**Shipped 2026-07-31** as `src/portability/patchLink.js`. Measured rather than
estimated — an earlier draft of this ADR guessed "about 1 kB" from a single
sample, and a review rightly objected that one measurement is not a property of
the format:

| Patch | JSON | Link |
|---|---|---|
| Default draft | 1 125 | **662** |
| Eight tracks | 2 932 | **1 042** |
| 23 tracks, modulation on every one | 9 748 | **1 637** |

Patch JSON is highly repetitive, so deflate does unusually well: even a maximal
patch lands at about a fifth of the 8 000-character ceiling. The objection was still
correct in principle, and the guards exist regardless of how comfortable the
numbers look — a versioned envelope, a hard decompressed-size cap, a checksum,
and a clean refusal into file export rather than any silent truncation. Nothing
outside the patch travels: the module reads no storage at all, so no profile,
logbook or annotation can leak into a link even by a later mistake.

The ceiling is a *sharing* limit rather than a browser one. Chrome and Firefox
accept far longer fragments; chat clients, issue trackers and mail agents are
what wrap and truncate, and a silently corrupted patch is worse than a refused
one.

**"Fragments are never sent to a server" is verified, not assumed.** Loading a
768-character patch link in a real browser against a logging HTTP server
produced 49 requests, none containing `patch=`; the server saw only
`GET /creator/`. The claim this whole tier rests on is therefore an observation.

An incoming link is **offered, never applied** — it names the patch and its
track counts and waits, because accepting replaces whatever the recipient had
open. The fragment is cleared afterwards so a reload does not re-offer a patch
they already decided about.

**2026-11-30: the same tier carries RDF.** A Graph Navigator link,
`/graph/#draft=…`, carries a proposed change to SSTIM as Turtle, drawn beside
the authoritative graph and never added to it
([KNOWLEDGE_BROWSER_UX.md](../technical/KNOWLEDGE_BROWSER_UX.md)). The encoding
both links use, with the guards above, now lives in
`src/portability/linkCodec.js`; `patchLink.js` keeps what is specific to a
patch.

**Tier 2 — File.** Already shipped: Patch Studio download/import, and the whole
instance export. Email, repository, USB stick. No discovery, but functional today.

**Tier 3 — Publication.** A stable URL somewhere the author controls, fetched by
"open from URL", exactly how ontology Turtle already loads. With the
patch → SSTIM RDF bridge ([ADR 0026](0026-patch-studio-catalog-bridge.md), gap
G10) a patch becomes a SHACL-validated, citable scientific object rather than an
opaque blob. Discovery via a build-time feed — a generated file, not a service.

**Tier 4 — Contribution.** Into the curated public graph, through the
consent-gated human review that already exists for ecosystem records
([ADR 0031](0031-qualified-ecosystem-records.md),
[ADR 0032](0032-visible-pending-status-ecosystem-records.md)).

**Tier 4 is where the moderation problem dissolves.** Reviewing a proposed
contribution is work already being done; operating a moderation queue is a
24/7 obligation with legal exposure. Same outcome, entirely different commitment.

### 3. One-click publication targets

🔶 Verified 2026-07-31 by documentation search; confirm scopes and quotas before
implementing.

| Target | Gives | Mechanism |
|---|---|---|
| **Zenodo** | A **DOI**, permanent archival, CERN-backed | REST API creates a deposition, uploads files and publishes; personal access token with write scope. Already used for SSTIM releases |
| **Mastodon** | A federated, boostable post with a real URL | `POST /api/v1/statuses` under `write:statuses`, with media attached by id |
| OSF ⚠️ | DOIs, research-artifact oriented | Unverified |
| GitHub Gist / Codeberg ⚠️ | Raw URLs, revision history | Unverified |

**"One-click" is the goal, not the first increment.** Every target above needs a
write-scoped credential, and BSC Lab is a static application with no server to hold
one. A long-lived Zenodo personal access token in `localStorage` is a genuine
credential surface — Zenodo's own documentation treats such tokens as secrets — and
the same applies to a Mastodon `write:statuses` token. So the ordering is:

1. produce the **research-object bundle** and Zenodo-shaped metadata as a local
   download — no credential involved, useful immediately, and the part that carries
   the scientific value;
2. design token storage, scope consent and the threat model explicitly;
3. only then wire direct API publication, proven first against the Zenodo sandbox.

Publishing consent must stay a separate act from signing in: a token that posts on
someone's behalf is not something to acquire silently during login.

### 4. The Fediverse connection is publication from *your* account

The natural Fediverse answer is not that BSC Lab federates. It is that **you
publish from your own identity, on your own instance, under your instance's
moderation** — and the network distributes it. BSC Lab hosts nothing.

This composes with ADR 0038: the same Mastodon OAuth that identifies you can
carry the token that posts. Sign in with your Fediverse account, publish a patch
to your own timeline, and it is an ActivityPub object with a stable URL that
others can boost, reply to and archive — with zero BSC Lab infrastructure.

**This does not reopen ADR 0008.** Posting to your account makes BSC Lab a
Fediverse *client*. ADR 0008 declined to be a Fediverse *server* — inboxes,
delivery queues, signatures, moderation. That distinction is exactly the one
ADR 0038 drew for login, applied to publication.

It does need a wider OAuth scope than identity alone (`write:statuses` plus media
upload), which is a consent question to surface honestly in the UI rather than
bundle into sign-in.

### 5. WebRTC is a synchronous transfer channel, for any two people

An earlier version of this reasoning claimed WebRTC suited moving data between
*your own* devices but not sharing with someone else. **That distinction was
wrong and is recorded here so it is not reinvented.** WebRTC neither knows nor
cares whether two endpoints belong to one person; a QR code that connects a
laptop to its owner's phone connects it to a colleague's phone identically.

The real axis is **synchronous versus asynchronous**:

- **WebRTC** transfers between two parties present at the same moment.
- **Publication** reaches someone who acts next week.

Neither substitutes for the other.

**What WebRTC actually costs**, against the "no server" headline: *signalling* is
unspecified by the protocol and needs an out-of-band channel; *STUN* is a
third-party dependency; *TURN* relays real traffic when NAT traversal fails, and
is the most server-like component in the design.

**QR signalling removes the signalling server** — the camera carries the offer and
answer out of band, so no application service is involved. It does **not** remove
STUN and TURN as a general matter, and an earlier draft of this ADR claiming it did
was wrong. Signalling and ICE are separate concerns: once peers have exchanged
descriptions they still negotiate candidates, and browsers now obscure local IPs
behind mDNS candidates, so even same-network connections depend on the browser's
privacy behaviour and the network's topology (client isolation on guest Wi-Fi
defeats it outright). Where a direct host-to-host route does exist, no external
server is contacted at all and the exchange works with **no internet whatsoever**;
where it does not, STUN or TURN is still required.

That good case is worth having — a workshop where everyone scans one code and
leaves with the patch, a lab group sharing a configuration, a training session
where practitioners take home the settings they just experienced — but it is a
best case to be detected and fallen back from, not a guarantee to design around.

**The unresolved part is scope, not transport.** Moving your own data means the
whole instance export, private notes included. Sharing with another person means
a *selection* — this patch, not your logbook. Getting that wrong hands someone
your personal reflections by accident, so selection and consent need designing
before this is built.

## Consequences

**What is gained.** Sharing that needs no server, survives the project outliving
its maintainers, produces citable artifacts, and carries no moderation
obligation. Publication targets that already exist and are free.

**What is given up**, stated plainly:

- **No real-time collaboration.** Two people cannot annotate the same node and
  watch each other work.
- **No in-app discovery** of other people's work until a feed exists, and even
  then it is a published index rather than a live database.
- **No comment threads.** Public annotation becomes an act of publication, not a
  reply button.

Those are exactly the features a hosted backend buys, and exactly the features
that turn a workbench into a social platform with the obligations attached.

**The resulting claim** is stronger than a backend would have produced: *user
content is shared the way the ontology is — as versioned, addressable, citable
artifacts, not as rows in our database.*

## Alternatives considered

**A multi-user hosted backend.** Declined above. Revisit only if a community
takes on operating and moderating it, which is a governance question before it is
a technical one.

**Solid pods.** Identity via Solid-OIDC, storage in the user's own pod. Annotations
are already RDF in named graphs with pseudonymised agent IRIs, which is close to
Solid's model exactly, and it would supply both seams at once while BSC Lab stores
nothing. Attractive and still deferred: pod availability is thin, and it would
couple usability to a smaller ecosystem than either Mastodon's or plain
local-first. Revisit once the storage seam has a second real implementation.

**IPFS / content-addressed storage.** Durability depends on pinning, which is
either paid or unreliable. Publication targets above give permanence for free.

**WebRTC as the sharing mechanism.** Rejected as a *replacement* for publication —
it cannot reach someone who is not present, offers no discovery, and leaves no
citable artifact. Retained as a candidate for co-located synchronous transfer,
and separately as the right technology for live shared sessions, which is a
distinct feature rather than a storage backend.
