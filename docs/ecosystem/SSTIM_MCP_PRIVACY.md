# SSTIM remote MCP privacy notice

Updated 17 December 2026. Applies only to the public read-only SSTIM MCP endpoint at `https://sstim-mcp.netlify.app/mcp`, which the SSTIM Reference plugins for ChatGPT and Claude use. It does not cover other SSTIM Workbench features, or the AI client you use it from: OpenAI, Anthropic and other MCP clients process your conversations under their own terms and privacy notices.

The endpoint is run by Renato Fabbri, SSTIM's maintainer and the plugins' developer, and hosted on Netlify. It needs no login, account, personal profile or user identifier, and it answers from public SSTIM ontology releases and SSTIM's public directory of the field: browsing releases, searching terms, retrieving individual concepts, searching the directory, and building a voluntary contribution-page link.

## What the endpoint receives

- **Tool inputs** that you or your assistant choose to send: a search phrase, a term identifier, a release number.
- **Request metadata** that every web request carries: an IP address and a user-agent string. Through ChatGPT, or a Claude connector, these belong to the provider's servers. A client running on your own computer, such as Claude Code, Cursor or a script, connects from your own network.

Do not put confidential research data, health information, credentials or other personal data in tool inputs. The endpoint does not need them, and the records it returns and the contribution-page links it builds are public.

## What it does with them, and what it keeps

- It uses tool inputs only to answer the request, from public files on GitHub Pages: the SSTIM Concept Reference API and, for directory searches, the published directory. Those fetches come from the endpoint and carry nothing about you.
- Apart from the count record below, it keeps nothing from a request: no tool inputs such as search text, no IP addresses, user-agent strings, conversations or identifiers. It does not submit GitHub issues.
- Since 29 November 2026 it counts its use, to learn which tools and terms are used and how well it performs, so that SSTIM can be improved. For each request it stores one record of: the UTC day, the MCP method, the tool name, whether the request succeeded, the name the client software reports for itself, the country our host's geolocation gives the connection (not the IP address), how long the request took (in bands), for searches how many terms or directory entries matched (in bands), and the SSTIM term that a lookup, feedback link or term search returned, as the published catalogue names it. Which directory entry a search returned is not recorded. No record holds anything that links it to a person.

## Who receives data

- **Netlify**, the host, processes each request's IP address to deliver it, apply a rate limit and give the country, and keeps its own operational records under [Netlify's privacy policy](https://www.netlify.com/privacy/).
- **The public.** Daily totals and summaries of the counts are published at <https://sstim-mcp.netlify.app/usage>. For clients whose names match software people use interactively (ChatGPT, Claude, Cursor and others), the read-out gives totals and the terms looked up over the whole window, without country and without per-day terms (decision records [0069](../decisions/0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md), [0070](../decisions/0070-usage-counts-record-terms-matches-speed-and-country.md) and [0071](../decisions/0071-usage-read-out-separates-probable-people.md)).
- Nobody else. Nothing is sold or used for advertising.

## How long it is kept

- Tool inputs and request metadata are not stored by the endpoint at all.
- Count records are kept without a time limit, because none identifies anyone; `/usage` reads back up to 90 days of them.
- Netlify keeps function logs for about a day, and its other records for the periods its own policy sets.

## Your choices

- Send only what a lookup needs; nothing you send is stored.
- There is no account or personal record to see, correct or delete, because none is kept.
- To use SSTIM without being counted at all, run the same tools on your own computer with the [`@sstim/mcp`](https://www.npmjs.com/package/@sstim/mcp) package. It reads the public API directly and sends nothing to this endpoint.
- You can disconnect the plugin in your AI client at any time.

If authenticated or write-enabled tools are ever added, this notice and the deployment will be revised before they are released.

For questions or requests about this endpoint, open a non-sensitive issue in the [SSTIM repository](https://github.com/w3c-cg/sstim/issues). Do not publish sensitive information in a public issue.
