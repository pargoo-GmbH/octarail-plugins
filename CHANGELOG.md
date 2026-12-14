# Changelog

## octarail 0.4.1

- The skill is now `tentacle`. In Claude Code, `/octarail:tentacle` followed by the task starts it by hand; `/octarail:task` no longer exists. The text of the skill is unchanged.
- The plugin shows as Octarail in Claude's plugin lists (`displayName`). Its name stays `octarail`.

## octarail 0.4.0

Breaking. Needs the gateway with the shared `octarail_` tools.

- The gateway's per-integration skill, connect and image upload tools are replaced by shared `octarail_` tools, and the skill no longer names the old ones. The skill starts each task with `octarail_list_integrations`, which returns the customer's integrations and the gateway's rules; those lead to `octarail_list_skills`, `octarail_read_skill`, `octarail_connect` and `octarail_upload_file`.
- The skill is now `task`. Claude loads it by itself before the first gateway tool; in Claude Code, `/octarail:task` followed by the task starts it by hand. It is written in short sentences, after ASD-STE100, and keeps only the start step and what the client does; the gateway's rules come from the gateway.
- A task can use more than one integration of the same customer, for example data from an analysis in an article. The rules for that come from the gateway, in `octarail_list_integrations`.
- The `SessionStart` hook is removed. The gateway sends its rules in the descriptions and results of its tools, and the skill holds the order of work.
- Codex is no longer supported: its plugin manifest, its MCP file and the `.agents` marketplace are removed. The plugin is for Claude Code and the Claude desktop app. To remove it from Codex: `codex plugin remove octarail@octarail`, then `codex plugin marketplace remove octarail`.
- The server is unchanged: `octarail` at `https://mcp.octarail.com/`.

## octarail 0.3.1

- Claude Code: the server always uses the general address `https://mcp.octarail.com/`; the option `customer` is removed. The Claude desktop app checks a plugin server's address without filling in plugin options, so sign-in there failed with any `customer`.
- People in several customers add each customer as its own server and turn off the plugin's server.

## octarail 0.3.0

- First release from this repository.
- Claude Code: the option `customer` sets the server address to `https://mcp.octarail.com/<customer>`; empty uses the general address.
