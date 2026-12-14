# octarail plugins

A plugin marketplace for Claude Code, in the terminal and in the Claude desktop app, with one plugin, `octarail`. It connects Claude to the [octarail](https://octarail.com) MCP gateway and gives it:

- a connector: the MCP server `octarail` (`https://mcp.octarail.com/`), which signs you in through your organization's account;
- the skill `tentacle`: Claude starts each task with `octarail_list_integrations`, which gives the customer's integrations and the gateway's rules, and obeys them. The skill adds what the client does: end the turn at a Stop, read the skills again after a summary, find tools with tool search, keep a task on one server, and send files with `octarail_upload_file`. Claude loads it by itself before the first gateway tool. In Claude Code you can also start it yourself: `/octarail:tentacle` followed by the task.

The plugin holds no customer data and no integration skills. Those come from the gateway after you sign in, and the gateway's rules come with its tools.

The plugin's server uses the general address, which serves you while you belong to exactly one customer. Your MCP addresses are in **My connections** at [portal.octarail.com](https://portal.octarail.com). The portal shows these commands with your values filled in.

In claude.ai and in the chat of the Claude desktop app, the gateway comes from your Claude organization's connector, which an Owner adds; the gateway's tools carry its rules there as well.

## Install

```bash
claude plugin install octarail --marketplace pargoo-GmbH/octarail-plugins
```

Then open `/mcp` in Claude Code and choose Authenticate on `plugin:octarail:octarail`. In the Claude desktop app, choose Connect on `octarail` in the session's MCP servers.

If you belong to several customers, the general address answers with the list of your addresses instead: see [More than one customer](#more-than-one-customer).

## Update

```bash
claude plugin marketplace update octarail
```

```bash
claude plugin update octarail@octarail
```

Then restart Claude Code. To update automatically, turn on auto-update for the `octarail` marketplace under `/plugin` → Marketplaces.

## Remove

```bash
claude plugin uninstall octarail@octarail
```

To remove the marketplace as well: `claude plugin marketplace remove octarail`.

## More than one customer

The plugin's server serves one customer, through the general address, so only while you belong to exactly one. If you belong to several, turn off `plugin:octarail:octarail` in `/mcp` and add each customer from My connections as its own server, `octarail-<customer>`. Keep the plugin installed: its skill works with every octarail server. While the plugin's server is on, do not also add a server for the same customer, or Claude lists every tool twice.

## Changing the plugin

- Claude Code reads the marketplace from `.claude-plugin/marketplace.json` at the repository root, and the plugin from `plugins/octarail`: `.claude-plugin/plugin.json`, `.mcp.json` and `skills/`.
- The plugin is a connector and a skill, nothing else. It has no hooks: the gateway sends its rules in the descriptions and results of its `octarail_` tools, and the skill holds the order of work.
- The skill names the gateway's tools and arguments exactly as the gateway defines them. Change it together with the gateway. It leaves out what the gateway's own tool texts already say, and it is written in short sentences, after ASD-STE100.
- Raise the version in `plugin.json` with every change: Claude Code only picks up a new version.
- Keep the MCP address free of `${user_config.*}`: the Claude desktop app compares the address before it fills in plugin options, so sign-in there fails.
- `npm ci`, then `node scripts/check.mjs`, checks what the validator does not: the skills' front matter parses as YAML, with `name` and `description` on one line; the plugin holds only its manifest, `.mcp.json` and skills, and declares no other components; `.mcp.json` is exactly the prd connector; the skill names `octarail_list_integrations` and no tool the gateway does not have or removed; no sentence in a skill is longer than 25 words. `node --test scripts/front-matter.test.mjs` tests the front matter check. `claude plugin validate .` and `claude plugin validate plugins/octarail` check the manifests. CI runs all four.
- Merging to `main` releases the plugin: Claude Code reads the marketplace from the default branch, so every install that updates gets it at once. Merge a change to the tools the skill names only once the gateway on prd serves them; test before that by installing from the branch.
- Release: merge to `main`, then `claude plugin tag plugins/octarail --push`, which tags `octarail--v<version>`. Note the change in `CHANGELOG.md`.

## License

[MIT](LICENSE)
