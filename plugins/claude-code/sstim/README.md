# SSTIM Reference for Claude Code

Use the local SSTIM tools to look up sensory-stimulation terms, compare frozen
releases, or validate a Turtle description. The plugin starts `@sstim/mcp`
over stdio and requires Node.js 20 or later.

```bash
claude plugin marketplace add w3c-cg/sstim
claude plugin install sstim-sensory-reference@sstim
```

Try asking Claude to compare the definition of Gamma 40 Hz in SSTIM 0.20.0
and 0.21.0. For a data workflow, ask it to check a Turtle stimulus against a
frozen profile and explain the shape, profile containment and namespace
results. The Python validator covers the Full profile's SHACL-SPARQL rules.

For public term lookup over HTTPS, the same marketplace offers
`sstim-reference@sstim`. The [MCP guide](https://w3c-cg.github.io/sstim/manual/mcp/)
describes the hosted and local workflows.
