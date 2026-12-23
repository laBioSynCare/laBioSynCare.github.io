# SSTIM discoverability and adoption plan

People should be able to find SSTIM through the problem they are trying to solve and get a first result quickly. Use a single checked description to connect an accessible explanation, a specialist account of the parameters and a reproducible data workflow. Separate the value of the reference from the capabilities of its implementations.

| Reader | First useful result | Next step |
|---|---|---|
| Curious reader or educator | Explain how a tone's pitch, a shared signal's rate and the strength of the delivery differ | Follow a term in Graph Navigator or a source in Published protocols |
| Sensory researcher | Compare the methods of two studies and identify what was measured, where, and what was unreported | Adapt checked stimulus and session records for a real methods section or dataset |
| Ontologist or data publisher | Explain why two level terms are outside Core even when its SHACL checks pass | Inspect the frozen profile closure, mappings, exact IRIs and validation JSON |
| Developer or AI integrator | Run one pinned validation or term lookup and see the resulting record | Try the same data in another client, or use the API and MCP tools with the same release |

## 1. Describe the breadth on package indexes

- Use package summaries, keywords, classifiers and project links to surface the intersection of sensory science, experimental methods, reproducibility and linked data. Use PyPI's classifier vocabulary for supported audiences, interfaces, topics, and languages. Describe the language coverage of the reference records separately from the language of the client and its documentation.
- Put a complete first task and routes to the cookbook, Python and JavaScript guides, and ontology reference near the top of each package description. The `music` PyPI listing is a useful model because it pairs specific search terms with a concrete first result and clear links to deeper material.
- Keep metadata tied to the artifact that carries it. In particular, the Python client reads and validates descriptions, the Workbench can author and preview reference patches, and the formal reference spans additional domains including clinical and preclinical terminology.
- Use vocabulary-specific terms in keyword fields and a few relevant, verified classifiers. Add project links to destinations people can use immediately. The site’s Dataset description identifies the released reference and its vocabulary languages, while package metadata identifies the client and its supported runtime.

## 2. Make common workflows runnable

- Give Python users a command that writes a validated Core or Core Plus example to standard output, using the existing stimulus builder. Document the pinned release path and a no-install browser path. Demonstrate term lookup, validation, batch reports, stimulus description and actual session capture with a working example or an existing tested recipe for each.
- Use the same frozen RDF starters across Python, JavaScript and research tool guides. Describe how to check the reported profile, interpret a partial Full-profile result, and distinguish a plan, a session record and a claim about evidence.
- Offer newcomer, sensory research, linked-data and application integration paths with a concrete task at the first step. Use examples from psychophysics, auditory and audiovisual work, multimodal metadata, and scientific reporting where the repository can support them.
- Put the worked Core and Core Plus comparison first in the public manual. Use the same frozen files in the walkthrough and package guides. The static build runs the JavaScript checks before publishing their results so the explanation and the reports describe the same inputs.

## 3. Make the Workbench manual a public directory

- Add a tool guide to the existing manual. Route by task to Graph Navigator, annotation, SPARQL, Patch Studio, reference presets and protocols, the Python and JavaScript clients, and local or hosted MCP. Link the generated OWL and SKOS references, released profiles, and Concept Reference API.
- Give OpenAI and Anthropic readers the available connection path and its capabilities. Use the checked-in distribution records for listing status and link the public marketplace or installation instructions as appropriate.
- Keep the shipping artifacts identifiable. The npm packages and the stdio MCP Registry entry have their own versions. The published ChatGPT and Claude directory plugins share the hosted endpoint, and the local Claude Code plugin runs the stdio server. Coordinate new hosted-directory metadata with the [OpenAI](OPENAI_PLUGIN_SUBMISSION.md) and [Anthropic](ANTHROPIC_PLUGIN_SUBMISSION.md) submission records.
- Add a registry and citation guide. Include the records in BioPortal, BARTOC, FAIRsharing, LOV, Wikidata and DBpedia, with Zenodo for citation and Software Heritage for source archives. Identify what each service catalogs. Use SSTIM's frozen release for the version cited or validated.
- Link these paths from the manual index, project README and package descriptions. Verify that the static build emits readable pages and working links at the canonical `/sstim/` mount.

## 4. Verify and publish

- Validate PyPI classifiers against the official list and inspect the built wheel and source distribution. Run the package suite, check the project URLs and long description, and exercise the starter command from the built wheel. Check the npm tarball metadata and run the Workbench tests, checks and prerendered build.
- Publish the reviewed site through the repository's dual-remote process. Verify the manual and external links on the deployed site before publishing packages that point to them. Use trusted publishing and follow the existing npm staging and approval workflow. Package upload versions and the pinned ontology version have independent lifecycles.
- After publication, inspect the public pages and package indexes for rendered descriptions, metadata and working links. Record package versions and registry observations in their existing ledgers. Track whether visitors reach the cookbook, the tool guides and the registries before optimizing for additional keywords or seeking further listings.

## 5. Prioritize tools by the work they save

| Priority | Candidate | What would justify building it |
|---|---|---|
| 1 | Check your own Turtle in the browser | Extend the walkthrough when readers bring their own drafts. Use local input and released profiles, show why a check fails, and make Python's complete Full-profile SHACL path easy to reach. Success means a reader can diagnose and correct a term or shape error in their own file. |
| 2 | Turn a real experiment into a reusable methods record | Work with a lab on a PsychoPy or jsPsych run, record the stimulus and actual events, and verify an independently usable dataset or methods artifact. Reuse the [HED/BIDS demonstrators](HED_BIDS_INTEROP.md) where applicable and keep their known mapping limits visible. |
| 3 | Review release changes in existing workflows | Start from the local MCP release-comparison tool. Add a CLI or browser equivalent when a maintainer needs a migration review without an assistant. Success means the reviewer can cite exact changes in definitions or mappings between two releases. |

Ask first-time readers to complete the four tasks above using the deployed site and packages. Record where they hesitate and whether they can explain the result. For research adoption, use the [existing adoption definition](ADOPTION.md) and [usage instruments](USAGE_SIGNALS.md). Count independently useful artifacts and completed tasks alongside page views and downloads.
