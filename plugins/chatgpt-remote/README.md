# SSTIM remote ChatGPT plugin (published)

This standalone portable plugin is OpenAI's **With MCP** ZIP upload of SSTIM Reference. Its transport is the read-only HTTPS endpoint deployed from `services/sstim-mcp-remote/`.

**SSTIM Reference 0.2.3** was public in ChatGPT's plugin directory on
12 December 2026. The **0.3.0** package (17 December 2026) adds the hosted
server's fifth tool, directory search, with new starter questions for people
assessing the field: who works with a kind of stimulation, how a product is
described in SSTIM terms, and binaural beats. It keeps plain-language lookup,
following and counting published links, comparing releases, and drafting
Turtle for validation in the SSTIM clients, with Portuguese, Spanish and
Italian listing translations.

[`scripts/chatgpt-plugin.test.mjs`](../../scripts/chatgpt-plugin.test.mjs) checks
the listing fields, tool references and Core template. The upload ZIP contains
`plugin.json`, `mcp.json`, `assets/` and `skills/`. The [submission record](../../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md)
records the deployed version and rebuild command.

## Try it in ChatGPT

Search the plugin directory for **SSTIM Reference** by Renato Fabbri where
plugin installation is available. Try asking how binaural and monaural beats
differ, with the exact released definitions and source links. For the
range of local and hosted client options, see the
[SSTIM MCP guide](https://w3c-cg.github.io/sstim/manual/mcp/).

## Prerequisites

- Netlify site `sstim-mcp` deployed and verified at `https://sstim-mcp.netlify.app/mcp`.
- Verified OpenAI developer identity and portal access.
- The exact OpenAI-supplied well-known challenge token hosted on the MCP origin.
- Successful Scan Tools, positive/negative test cases and verified listing URLs.

See [submission checklist](../../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md). Use the OpenAI **With MCP** path with the HTTPS endpoint; do not submit the local stdio JSON as a public web/mobile MCP plugin.

Project and stewardship: [SSTIM W3C Community Group](https://www.w3.org/community/sstim/). [BioSynCare](https://biosyncare.com) supports the development of SSTIM and SSTIM Workbench and contributes to SSTIM; it is not the standards authority.
