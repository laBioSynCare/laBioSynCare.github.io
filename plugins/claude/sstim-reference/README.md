# SSTIM Reference for Claude

Look up how SSTIM defines sound, light, touch and other sensory stimuli, and
who works with them. Claude can explain a term in everyday language, link to
the published definition and the release it came from, and search SSTIM's
directory of the field: companies, products, laboratories, standards and open
tools, each listed from a public source.

## Try a question

- **Who works with 40 Hz light and sound stimulation?** Ask Claude for the
  companies and laboratories in SSTIM's directory, with their sources.
- **My app plays 10 Hz pulsed tones. Which SSTIM terms describe it?** Ask
  Claude how the product could also get its own SSTIM record.
- **Where do the two tones go in binaural and monaural beats?** Ask Claude for
  the two definitions and their source links.
- **What does Alpha mean here, and which terms are more specific?** Ask Claude
  to count and name the direct links in SSTIM 0.21.0.
- **Does SSTIM have a name for rhythmic changes in brightness?** Ask Claude to
  search the vocabulary and explain what the closest published terms cover.

[Browse terms in SSTIM Workbench](https://w3c-cg.github.io/sstim/manual/python/#term-lookup)
· [SSTIM MCP guide](https://w3c-cg.github.io/sstim/manual/mcp/)

## Use in Claude

Add a custom connector named **SSTIM Reference** in Claude. Enter
`https://sstim-mcp.netlify.app/mcp` and choose **No sign in** for the connector.
The skill and the connector can also be loaded together from the SSTIM
marketplace, as the
[repository's plugin guide](https://github.com/w3c-cg/sstim/blob/main/plugins/README.md)
describes, along with how to check a local copy.

## Research and technical workflows

- Compare the definition of **Gamma 40 Hz** across SSTIM 0.20.0 and 0.21.0.
  Ask for exact identifiers, release-specific records and the wording that
  changed.
- Describe a sound-and-light stimulus in plain language, then draft Turtle
  using the terms from a named release. Validate the draft in a separate
  SSTIM client. [Worked example](https://w3c-cg.github.io/sstim/manual/first-example/)
- Suggest a correction by requesting a link you can review and submit yourself.

The public MCP endpoint exposes five tools.

| Tool | What it returns |
|---|---|
| `sstim_search_concepts` | Terms matching a name, identifier or definition |
| `sstim_get_concept` | A released term record with definitions, relationships and provenance |
| `sstim_list_releases` | Available frozen releases |
| `sstim_prepare_feedback` | A contribution link for human review |
| `sstim_search_directory` | Directory entries of the field, in name order or by match, with each product's SSTIM record and profile page; a listing, not an endorsement or ranking |

## Privacy and project

The hosted connector uses search phrases and term identifiers to look up
public reference records. The privacy notice
describes operational logs and aggregate usage counts. Keep confidential or
personal data out of searches and feedback. [Privacy notice](https://github.com/w3c-cg/sstim/blob/main/docs/ecosystem/SSTIM_MCP_PRIVACY.md) · [Usage terms](https://github.com/w3c-cg/sstim/blob/main/docs/ecosystem/SSTIM_MCP_TERMS.md)

SSTIM is developed through the W3C Sensory Stimulation Vocabulary Community
Group. The group publishes its work as Community Group material. BioSynCare supports
the development of SSTIM and SSTIM Workbench.
[Community Group](https://www.w3.org/community/sstim/) · [BioSynCare](https://biosyncare.com) · [Source](https://github.com/w3c-cg/sstim) · [Issues](https://github.com/w3c-cg/sstim/issues)
