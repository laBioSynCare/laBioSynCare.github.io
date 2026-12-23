# Ideas for the SSTIM MCP tools

**Status:** ideas, not commitments, collected on 2026-11-30. Maintainer: Renato
Fabbri. Ideas 3 and 5 are built, in the stdio package only, from `@sstim/mcp`
0.4.0: the maintainer asked for them on 2026-12-01, and since neither changes
the hosted tool list (point 2), the plugins are unaffected and no boundary below
moved. The others are not built. An idea moves into code only by a decision
recorded with the change, in an ADR when it touches one of the boundaries below.

What exists is listed in the [package README](../../packages/sstim-mcp/README.md#tools):
ten tools in the stdio package `@sstim/mcp`, four of them also on the hosted
endpoint ([its README](../../services/sstim-mcp-remote/README.md#tools)), which
adds `sstim_search_directory` since 2026-12-17
([ADR 0076](../decisions/0076-sstim-reference-searches-the-directory.md));
the stdio package does not have that one yet. Both
servers offer tools only. Neither answers MCP resource or prompt requests, and
no tool declares an output schema.

## What any new tool has to respect

1. **The hosted endpoint stays read-only and credential-free.** Its tools never
   submit, hold no credential and cannot change canonical RDF (CLAUDE.md §2). A
   tool that needs a secret or writes anything belongs in the stdio package,
   behind an operator opt-in, as `sstim_submit_contribution` is.
2. **A change to the hosted tool list changes what the plugins were built
   against.** The published ChatGPT and Claude plugins
   ([OpenAI](OPENAI_PLUGIN_SUBMISSION.md), [Anthropic](ANTHROPIC_PLUGIN_SUBMISSION.md))
   use its tool definitions, so a hosted change ships with the next plugin
   upload, as the zod 4 upgrade does ([SECURITY.md](../../SECURITY.md)). A new
   field in a result changes no definition, because no tool declares an output
   schema.
3. **A tool description is product copy.** It says what the software does for
   the person using it, so the wellness framing of CLAUDE.md §3.5 binds it.
4. **Use is measured, so judge ideas by it.** The hosted endpoint counts calls
   by tool and outcome ([ADR 0069](../decisions/0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md)
   to [ADR 0071](../decisions/0071-usage-read-out-separates-probable-people.md)),
   and a new tool appears in `/usage` without further work. In the first reading
   ([USAGE_SIGNALS.md](USAGE_SIGNALS.md) §6), the software people use had listed
   the tools and called none.
5. **The stdio package is released through trusted publishing**
   (`publish-mcp-npm.yml`), first used for 0.4.0 on 2026-12-01: the workflow
   stages the version and the maintainer approves it with 2FA
   ([packages/README.md](../../packages/README.md#release)).

## Ideas

### 1. Show a proposal on the graph: `sstim_proposal_link`

Takes a title, a reason and Turtle, optionally with the entry to open and one
or two hops of context, and returns a Graph Navigator `#draft=` link, or the
reason there is none: Turtle the navigator could not read, or a proposal too
large for a link, which is then attached as a file instead. The checks are those
of `scripts/draft-link.mjs`, and what the link shows is described in
[KNOWLEDGE_BROWSER_UX.md](../technical/KNOWLEDGE_BROWSER_UX.md).

- **Why.** `sstim_draft_contribution` writes a proposal as text. This lets the
  person see where it would sit among SSTIM's terms before anyone files it, and
  nothing is sent anywhere: the proposal stays in the fragment, which the
  browser keeps to itself (measured on 2026-11-30: none of 204 requests per load
  carried it).
- **Where.** Both. It is pure computation, with no credential and no write, so
  it fits the hosted boundary, but it would be a sixth hosted tool (point 2, and
  the tool list in CLAUDE.md §2). An alternative that adds no tool to the
  stdio list: `sstim_draft_contribution` takes optional Turtle and returns the
  link beside its text. That tool is not on the hosted endpoint.
- **Cost.** The format lives in the app (`src/portability/linkCodec.js`,
  `src/ui/graph/draftLink.js`, `draftOverlay.js`), which no package ships.
  Moving it into `@sstim/core`, as `@sstim/core/draft-link` say, would give the
  MCP package, the script and any other client one copy. It is small (canonical
  JSON, raw deflate, base64url and an eight-character SHA-256 tag), so the Python
  client could carry it too.

### 2. A graph link in every result

`sstim_search_concepts` and `sstim_get_concept` return the Concept Reference
API's JSON address (`detailUrl`), which a person cannot read. Adding the term's
Graph Navigator address, `…/graph/#sstim:Term`, which opens folded to the
term's neighbourhood, gives the assistant something to hand over.

- **Where.** Both, through the shared client, and no tool definition changes
  (point 2).
- **Cost.** Small. The cheapest idea here.

### 3. Validate a description: `sstim_validate`

**Built in `@sstim/mcp` 0.4.0, stdio only.** It wraps `@sstim/core`, declared
as an optional dependency so an offline or minimal install still runs the other
tools, and parses its input as Turtle first: `validate()` reads a newline-free
string as a file name, which a tool relaying a model's text must never allow.

Checks a small Turtle description against a profile (`core`, `core-plus`,
`full`) and returns the SHACL report. Today the package README says the tools
do not validate and points to the clients.

- **Why.** An assistant that writes SSTIM RDF could check its own output
  instead of asking the person to run a command.
- **Where.** Stdio first, wrapping the `@sstim/core` validator, whose results
  for the Full profile are `PARTIAL` because `rdf-validate-shacl` cannot
  evaluate `sh:sparql` ([packages/README.md](../../packages/README.md)). On the
  hosted endpoint every call costs SHACL time and memory, so it would need a
  small input cap on top of the per-address rate limit.

### 4. Build a session: `sstim_build_session`

Turns a stated clock, a stimulus and its events into a session graph that the
Full profile accepts, through the session builder both clients already have
([ADR 0058](../decisions/0058-session-builder-in-the-clients.md)).

- **Why.** It is the tool-neutral core of every exporter in
  [ADOPTION.md](ADOPTION.md) §3 D. For an assistant working inside experiment
  code (PsychoPy, jsPsych), it is the shortest path from what the code did to
  an SSTIM session file.
- **Where.** Stdio.
- **Cost.** The builder exists. The tool is a thin wrapper plus input checks.

### 5. Compare a term across releases: `sstim_compare_releases`

**Built in `@sstim/mcp` 0.4.0, stdio only**, through the shared client
(`compareConcept`), so the hosted endpoint can offer it with the next plugin
upload without new code.

Returns what changed for one term between two releases: definition, labels,
relations, and any deprecation with its replacement.

- **Why.** "Retrieve this IRI in 0.20.0 and 0.21.0 and report the differences"
  is one of the package README's example tasks, and today the assistant diffs
  two `sstim_get_concept` results itself.
- **Where.** Both, through the shared client. Read-only.
- **Cost.** Small: the Concept Reference API already holds a record per term
  per release.

### 6. Prompts for the proposal workflow

MCP prompts, which neither server offers yet, that take an assistant through
search, draft, show (idea 1) and the contribution form, in that order. The
epistemic status and the rule that nothing is submitted automatically are then
stated once, not rediscovered in every conversation.

- **Where.** Both.
- **Cost.** Small, but clients differ in how they surface prompts.

## Not candidates

- Anything that runs, schedules or recommends a stimulation session for a
  person, or gives health advice. SSTIM describes stimulation; an assistant
  does not deliver it through these tools (CLAUDE.md §3.5).
- Submitting from the hosted endpoint, or any hosted tool that needs a
  credential.
- Writing to the ontology from any tool. No AI system has canonical write
  authority (CLAUDE.md §1); changes go through review.
