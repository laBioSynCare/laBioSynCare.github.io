# SSTIM remote ChatGPT plugin (published)

This standalone portable plugin is OpenAI's **With MCP** ZIP upload of SSTIM Reference. Its transport is the read-only HTTPS endpoint deployed from `services/sstim-mcp-remote/`.

**Status:** published. Version 0.1.0 is in ChatGPT's plugin directory as SSTIM Reference (seen 2026-11-27). This directory holds 0.2.0, prepared 2026-12-01 and not yet uploaded. It changes `plugin.json` (listing text, starter prompts, one review case) and the skill, which teaches ChatGPT to search by a term's words, give each term's IRI as a link, answer in the user's language, compare a term between releases, and draft a stimulus description that the Core profile accepts. The server and its four tools are unchanged. [`scripts/chatgpt-plugin.test.mjs`](../../scripts/chatgpt-plugin.test.mjs) holds these files to the server's tools and validates the skill's template. The upload is this directory without this README: `plugin.json`, `mcp.json`, `assets/` and `skills/`, byte for byte. The [submission record](../../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md#what-openai-holds-version-010) gives the uploaded archive's hash and how to rebuild it.

## Prerequisites

- Netlify site `sstim-mcp` deployed and verified at `https://sstim-mcp.netlify.app/mcp`.
- Verified OpenAI developer identity and portal access.
- The exact OpenAI-supplied well-known challenge token hosted on the MCP origin.
- Successful Scan Tools, positive/negative test cases and verified listing URLs.

See [submission checklist](../../docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md). Use the OpenAI **With MCP** path with the HTTPS endpoint; do not submit the local stdio JSON as a public web/mobile MCP plugin.

Project and stewardship: [SSTIM W3C Community Group](https://www.w3.org/community/sstim/). [BioSynCare](https://biosyncare.com) supports the development of SSTIM and SSTIM Workbench and contributes to SSTIM; it is not the standards authority.
