// Checks what `claude plugin validate` does not: each plugin is a connector and skills only, its MCP address works
// in the Claude desktop app and points at prd, and its skills name only the gateway's current tools.
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const errors = [];
const expect = (ok, message) => {
  if (!ok) errors.push(message);
};

// What a plugin may hold: its manifest, its MCP servers and its skills. No hooks: the gateway sends its rules in the
// descriptions and results of its octarail_ tools (octarail ADR-031 section 9).
const allowedEntries = new Set(['.claude-plugin', '.mcp.json', 'skills']);

// The gateway's own tools (`gatewayToolNames` in the gateway's `modules/integrations/names/tool-prefix.ts`).
const gatewayTools = new Set([
  'octarail_list_skills',
  'octarail_read_skill',
  'octarail_connect',
  'octarail_upload_file',
]);

// Tool names the gateway removed in ADR-031.
const removedTools = /_gateway_(list|read)_skill|(begin|finish)_image_upload|<prefix>_connect/;

const market = read('.claude-plugin/marketplace.json');

for (const entry of market.plugins) {
  const dir = entry.source.replace(/^\.\//, '');
  const plugin = read(`${dir}/.claude-plugin/plugin.json`);

  expect(plugin.name === entry.name, `${entry.name}: plugin.json names another plugin`);
  expect(
    entry.version === undefined || entry.version === plugin.version,
    `${entry.name}: versions differ (marketplace ${entry.version}, plugin.json ${plugin.version})`,
  );
  expect(plugin.hooks === undefined, `${entry.name}: plugin.json must not declare hooks`);

  for (const name of readdirSync(dir)) {
    expect(allowedEntries.has(name), `${entry.name}: unexpected ${dir}/${name}`);
  }

  const servers = Object.entries(read(`${dir}/.mcp.json`).mcpServers);
  expect(servers.length > 0, `${entry.name}: .mcp.json names no server`);

  for (const [name, server] of servers) {
    // The Claude desktop app checks a plugin server's address without substituting ${user_config.*}.
    expect(
      !server.url.includes('${'),
      `${entry.name}/${name}: the MCP address must not contain variables`,
    );
    expect(
      new URL(server.url).origin === 'https://mcp.octarail.com',
      `${entry.name}/${name}: the MCP address must be on https://mcp.octarail.com (prd)`,
    );
    expect(server.oauth?.clientId, `${entry.name}/${name}: no OAuth client ID`);
  }

  const skillsDir = `${dir}/skills`;
  const skills = existsSync(skillsDir) ? readdirSync(skillsDir) : [];
  expect(skills.length > 0, `${entry.name}: no skills`);

  for (const skill of skills) {
    const path = `${skillsDir}/${skill}/SKILL.md`;

    if (!existsSync(path)) {
      errors.push(`${entry.name}: ${skillsDir}/${skill} has no SKILL.md`);
      continue;
    }

    const text = readFileSync(path, 'utf8');
    const front = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';

    expect(
      new RegExp(`^name: ${skill}$`, 'm').test(front),
      `${path}: the front matter's name must be ${skill}`,
    );
    expect(/^description: \S/m.test(front), `${path}: no description`);
    expect(!removedTools.test(text), `${path}: names a tool the gateway removed`);

    for (const [tool] of text.matchAll(/\boctarail_[a-z_]+/g)) {
      expect(gatewayTools.has(tool), `${path}: the gateway has no tool ${tool}`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log('Plugins are fine.');
