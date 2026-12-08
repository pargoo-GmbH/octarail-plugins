# octarail plugins

A plugin marketplace for Claude Code and Codex with one plugin, `octarail`. It connects your AI client to the [octarail](https://octarail.com) MCP gateway and gives it:

- the MCP server `octarail` (`https://mcp.octarail.com/`), which signs you in through your organization's account;
- the skill `octarail`: how to load an integration's skills from the gateway and keep to them;
- a `SessionStart` hook that puts the core of those rules into every session.

The plugin holds no customer data and no integration skills. Those come from the gateway after you sign in.

Your MCP address and short customer name are in **My connections** at [portal.octarail.com](https://portal.octarail.com). The portal shows these commands with your values filled in.

## Claude Code

Install, with your customer's short name:

```bash
claude plugin install octarail --marketplace pargoo-GmbH/octarail-plugins --config customer=<customer>
```

Then open `/mcp` in Claude Code and choose Authenticate on `plugin:octarail:octarail`.

To change the customer later, run `/plugin configure octarail@octarail` in Claude Code. Without a customer the server uses the general address, which works only while you belong to exactly one customer.

Update:

```bash
claude plugin marketplace update octarail
```

```bash
claude plugin update octarail@octarail
```

Then restart Claude Code. To update automatically, turn on auto-update for the `octarail` marketplace under `/plugin` → Marketplaces.

Remove: `claude plugin uninstall octarail@octarail`.

## Codex

```bash
codex plugin marketplace add pargoo-GmbH/octarail-plugins
```

```bash
codex plugin add octarail@octarail
```

```bash
codex mcp login octarail
```

Codex asks you to trust the plugin's hook; approve it.

The plugin's server uses the general address, which works while you belong to exactly one customer. If you belong to several, add this to `~/.codex/config.toml` with the customer the plugin should use; it replaces the plugin's server address:

```toml
[mcp_servers.octarail]
url = "https://mcp.octarail.com/<customer>"
scopes = ["openid", "profile", "email", "offline_access"]

[mcp_servers.octarail.oauth]
client_id = "403071890479917662"
callback_port = 8790
```

Update: `codex plugin marketplace upgrade octarail`, then start a new session.

Remove: `codex plugin remove octarail@octarail`.

## More than one customer

The plugin's server serves one customer. Add each further customer from My connections as its own server, `octarail-<customer>`. Do not add a server there for the customer the plugin already uses, or the client lists every tool twice.

## Changing the plugin

- Both clients read the marketplace from the repository root: `.claude-plugin/marketplace.json` (Claude Code) and `.agents/plugins/marketplace.json` (Codex).
- Claude Code reads `plugins/octarail/.claude-plugin/plugin.json` and `.mcp.json`; Codex reads `.codex-plugin/plugin.json` and `codex-mcp.json`. The Codex hook is the same command as `hooks/hooks.json`, inside `.codex-plugin/plugin.json`. Change both halves together.
- Raise the version in both `plugin.json` files with every change: clients only pick up a new version.
- `node scripts/check.mjs` checks that the halves agree; `claude plugin validate .` and `claude plugin validate plugins/octarail` check the manifests. CI runs all three.
- Release: merge to `main`, then `claude plugin tag plugins/octarail --push`, which tags `octarail--v<version>`. Note the change in `CHANGELOG.md`.

## License

[MIT](LICENSE)
