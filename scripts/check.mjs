// Checks that the Claude Code and Codex halves of each plugin agree.
import { readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const errors = [];
const expect = (ok, message) => {
  if (!ok) errors.push(message);
};

const claudeMarket = read('.claude-plugin/marketplace.json');
const codexMarket = read('.agents/plugins/marketplace.json');

expect(
  claudeMarket.name === codexMarket.name,
  'Both marketplaces must have the same name',
);

for (const entry of claudeMarket.plugins) {
  const dir = entry.source.replace(/^\.\//, '');
  const codexEntry = codexMarket.plugins.find((p) => p.name === entry.name);

  expect(codexEntry, `${entry.name}: missing from the Codex marketplace`);
  expect(
    codexEntry?.source?.path === entry.source,
    `${entry.name}: the two marketplaces point at different folders`,
  );

  const claude = read(`${dir}/.claude-plugin/plugin.json`);
  const codex = read(`${dir}/.codex-plugin/plugin.json`);

  expect(claude.name === entry.name, `${entry.name}: Claude plugin name differs`);
  expect(codex.name === entry.name, `${entry.name}: Codex plugin name differs`);
  expect(
    claude.version === codex.version,
    `${entry.name}: versions differ (Claude ${claude.version}, Codex ${codex.version})`,
  );

  const claudeHooks = JSON.stringify(read(`${dir}/hooks/hooks.json`).hooks);
  const codexHooks = JSON.stringify(codex.hooks?.hooks);
  expect(claudeHooks === codexHooks, `${entry.name}: the two hooks differ`);

  const claudeServers = read(`${dir}/.mcp.json`).mcpServers;
  const codexServers = read(`${dir}/${codex.mcpServers}`).mcpServers;
  expect(
    JSON.stringify(Object.keys(claudeServers).sort()) ===
      JSON.stringify(Object.keys(codexServers).sort()),
    `${entry.name}: the two MCP files name different servers`,
  );

  for (const [name, server] of Object.entries(claudeServers)) {
    const other = codexServers[name];
    if (!other) continue;
    // The Claude desktop app checks a plugin server's address without substituting ${user_config.*}.
    expect(
      !server.url.includes('${'),
      `${entry.name}/${name}: the MCP address must not contain variables`,
    );
    expect(
      server.url === other.url,
      `${entry.name}/${name}: MCP addresses differ`,
    );
    expect(
      server.oauth?.clientId === other.oauth?.client_id,
      `${entry.name}/${name}: OAuth client IDs differ`,
    );
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log('Plugins agree.');
