# Changelog

## octarail 0.4.0

Breaking. Needs the gateway with the shared `octarail_` tools.

- The skill uses the gateway's shared tools, which take the integration as the argument `integration`: `octarail_list_skills` and `octarail_read_skill` for every enabled integration, connected or not; `octarail_connect` for an integration you have not connected; `octarail_upload_file`, which returns a one-time link and the `curl` command that sends the file. The gateway's per-integration skill, connect and image upload tools are gone, and the skill no longer names them.
- The skill is now `task`. Claude loads it by itself before the first gateway tool; in Claude Code, `/octarail:task` followed by the task starts it by hand. It is written in short sentences, after ASD-STE100, and leaves out what the gateway's own tool texts say.
- A task can use more than one integration of the same customer, for example data from an analysis in an article. The skill reads each integration's skills before its first tool and keeps IDs and approvals with their integration.
- The `SessionStart` hook is removed. The gateway sends its rules in the descriptions and results of its tools, and the skill holds the order of work.
- Codex is no longer supported: its plugin manifest, its MCP file and the `.agents` marketplace are removed. The plugin is for Claude Code and the Claude desktop app. To remove it from Codex: `codex plugin remove octarail@octarail`, then `codex plugin marketplace remove octarail`.
- The server is unchanged: `octarail` at `https://mcp.octarail.com/`.

## octarail 0.3.1

- Claude Code: the server always uses the general address `https://mcp.octarail.com/`; the option `customer` is removed. The Claude desktop app checks a plugin server's address without filling in plugin options, so sign-in there failed with any `customer`.
- People in several customers add each customer as its own server and turn off the plugin's server.

## octarail 0.3.0

- First release from this repository.
- Claude Code: the option `customer` sets the server address to `https://mcp.octarail.com/<customer>`; empty uses the general address.
