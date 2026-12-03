# ADR 0074: Users' data is never minted in SSTIM's namespace

**Status:** Accepted · 2026-12-03 · the maintainer asked for the decision to be
made and applied in session ("we should decide now which path to use and patch
this repo to use it"). Amends [ADR 0003](0003-named-graphs-for-modules.md) and
CLAUDE.md §5.1 and §5.5.

## Context

PR #18 showed that the public validator refuses every session package the
Workbench exports. `sstim validate session.ttl --profile full --version 0.21.0`
(`sstim` 0.4.0) found the SHACL conformant but refused the package, because
its subjects were minted under
`https://w3id.org/sstim/implementation/bsclab/session/`; nominating the BSC Lab
implementation IRI was refused too. Measured on 2026-12-03, the same pattern
ran through all of the Workbench's user data:

| What | Minted under | Routed by w3id |
|---|---|---|
| A user's annotation | `…/implementation/bsclab/annotation/{pseudonym}/{id}` | No |
| The user, as the annotation's agent | `…/implementation/bsclab/user/{pseudonym}` | No |
| A user's private and the public annotation graphs | `…/implementation/bsclab/annotation/{pseudonym}` and `…/public` | No |
| An exported session package | `…/implementation/bsclab/session/{id}`, chosen by the caller | No |
| A projected session record | `…/implementation/bsclab/session/{id}`, hard-coded | Only the committed reference session |

Three problems follow. Anyone may deploy the Workbench
([PORTABLE_DEPLOYMENT.md](../technical/PORTABLE_DEPLOYMENT.md)), so a
deployment that is not BSC Lab minted identifiers in a namespace only SSTIM's
curator controls and can make resolve. The data belongs to its users, yet its
identifiers claimed SSTIM as their authority. And every user's note and session
carried BSC Lab's name, which the maintainer judged non-neutral: BSC Lab is too
close to BSC, the framework of a commercial product. The maintainer ruled that
the validator keeps its protection.

## Decision

1. **`https://w3id.org/sstim` names only what SSTIM's curator publishes:**
   terms, shapes and curated records, including the curated records under an
   implementation's path, such as BSC Lab's seed presets, protocols, evidence
   and reference sessions. Nothing published there is renamed.
2. **Data a user creates is never minted there**, in any deployment of any
   implementation, nor under any implementation's path. By default it is
   named by a `urn:uuid`, which needs no authority: a name-based UUIDv8 (RFC
   9562, built from SHA-256 as its Appendix B.2 shows) over a fixed namespace
   UUID and `kind:key`, where the key is the record's own stable id. The same
   record gets the same identifier on every deployment and after a move
   between deployments. `src/rdf/userDataIri.js` implements it.
3. **Whoever holds the data may use a base under a domain they control
   instead.** Code that mints identifiers from local ids takes that base from
   its caller and never defaults to SSTIM's namespace. A base in SSTIM's
   namespace is accepted only for records marked as curated.
4. **The validator is unchanged.** Its refusal of external data minted in
   SSTIM's namespace is this rule seen from the other side.

### Applied now

- **Annotations.** The annotation is `urn:uuid` from its id, so it has one
  identifier whoever views it. Its pseudonymous agent and its owner's private
  graph are `urn:uuid` from the pseudonym, and every public note sits in one
  graph, `PUBLIC_ANNOTATION_GRAPH_IRI`
  (`urn:uuid:79336999-a6f7-8508-bbbe-f34e421628f4`). These identifiers were
  always derived at export, never stored or routed, so nothing is migrated;
  files exported before keep the old IRIs.
- **Session records.** `projectSession` requires a `base`. The golden fixtures,
  which are curated synthetic records, pass `GOLDEN_SESSION_OPTIONS` (BSC Lab's
  session path, `curated: true`), so their projections are unchanged.
- **Session packages.** `projectPatch` refuses a session IRI in SSTIM's
  namespace. Under a `urn:uuid` session IRI it names tracks and controls by
  fragment (`#track-audioTracks-1`), since a URN has no path. Exported this way,
  a package passes `sstim validate --profile full --version 0.21.0` with
  `sstim` 0.4.0, which refused every package before.
- **`src/rdf/namespaces.js`** drops `BSCLAB_ANNOTATION`, `BIOSYNCARE_SESSION`,
  `BIOSYNCARE_ANNOTATION` and their prefixes, and adds `SSTIM_ROOT` and
  `isSstimIri`.

## Consequences

- No implementation's name, BSC Lab's included, appears in users' data, and an
  independent deployment mints nothing in SSTIM's namespace.
- `urn:uuid` identifiers do not dereference. Neither did the ones they replace,
  which no w3id rule routed. A holder who wants resolvable identifiers mints
  under their own domain.
- Annotation identifiers no longer embed the owner's pseudonym; attribution
  stays in `prov:wasAttributedTo`.
- **Not done.** No interface yet exports session records or packages. When one
  does, it must mint a session's base once and store it with the record, as a
  `urn:uuid:<uuid>#` or the holder's own base, because a session's local ids
  are not unique beyond the record; the session schema will need a field for
  it. BioSynCare's own exports are BioSynCare's decision, and SSTIM no longer
  declares session or annotation namespaces for it.

## Alternatives considered

- **`w3id.org/sstim/session/` and `/annotation/`**, proposed on 2026-12-03 to
  remove BSC Lab's name. `https://w3id.org/sstim/session` is already the
  session module's ontology IRI. The change would also move users' data into
  the standard's own namespace, implying SSTIM answers for it. Only one
  implementation could hold the path, and the validator refuses it for the
  same reason it refuses `bsclab`.
- **Keep `implementation/bsclab/`.** It leaves BSC Lab's name on users' data,
  minted by deployments that are not BSC Lab, and the validator refuses it.
- **The deploying origin as the default base.** This is decentralized, but
  identifiers would change when an instance moves between origins, and
  development origins would leak into data. It remains available as an
  explicit base.
- **A random UUID per export.** The same record would get a new identifier
  every time it is exported.
- **Relaxing the validator for the Workbench.** The maintainer ruled it out,
  and it would hide the collision rather than resolve it.
