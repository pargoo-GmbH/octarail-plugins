// Checks what `claude plugin validate` does not: each plugin is the prd connector and skills only, and its skills
// start with the gateway's entry tool and name no tool the gateway does not have, in sentences of at most 25 words.
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const errors = [];
const expect = (ok, message) => {
  if (!ok) errors.push(message);
};

// The connector, as the plugin ships it: the prd gateway and its Zitadel MCP client. Change it here on purpose only.
// The address has no ${user_config.*}: the Claude desktop app checks a plugin server's address without filling it in.
const connector = {
  octarail: {
    type: 'http',
    url: 'https://mcp.octarail.com/',
    oauth: { clientId: '403071890479917662', callbackPort: 8791 },
  },
};

// What a plugin may hold: its manifest, its MCP servers and its skills, in the default places. No hooks: the gateway
// sends its rules in the descriptions and results of its octarail_ tools (octarail ADR-031 section 9).
const allowedEntries = new Set(['.claude-plugin', '.mcp.json', 'skills']);
const allowedManifestKeys = new Set([
  'name',
  'version',
  'description',
  'author',
  'homepage',
  'repository',
  'license',
  'keywords',
]);
const componentKeys = [
  'commands',
  'agents',
  'skills',
  'hooks',
  'mcpServers',
  'lspServers',
  'outputStyles',
];

// The gateway's own tools (`gatewayToolNames` in the gateway's `modules/integrations/names/tool-prefix.ts`).
const gatewayTools = [
  'octarail_list_integrations',
  'octarail_list_skills',
  'octarail_read_skill',
  'octarail_connect',
  'octarail_upload_file',
];

// The tool a skill must start with: it returns the customer's integrations and the gateway's rules, which lead to
// the other tools.
const entryTool = 'octarail_list_integrations';

// Per-integration tools the gateway removed in ADR-031, as a whole tool name with any prefix.
const removedTool =
  /^[a-z0-9-]*_(gateway_list_skills|gateway_read_skill|begin_image_upload|finish_image_upload|connect)$/;

// Skills are written in short sentences, after ASD-STE100: at most 25 words, a code span counting as one word.
const maxSentenceWords = 25;

/** The sentences of a Markdown text that are longer than `maxSentenceWords`; headings are not sentences. */
function longSentences(text) {
  return text
    .replace(/`[^`\n]*`/g, 'x')
    .split('\n')
    .filter((line) => !line.startsWith('#'))
    .map((line) => line.replace(/^\s*(?:[-*]|\d+\.)\s+/, ''))
    .flatMap((line) => line.split(/(?<=[.!?])\s+/))
    .filter((sentence) => sentence.split(/\s+/).filter(Boolean).length > maxSentenceWords);
}

/** A tool name as the gateway serves it: Claude Code's `mcp__<server>__` namespace taken off. */
const gatewayName = (token) =>
  token.startsWith('mcp__') ? token.slice(token.lastIndexOf('__') + 2) : token;

/** The front matter's `key: value` lines, one line each, quotes taken off. */
function frontMatter(text) {
  const block = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/)?.[1];
  const values = {};

  for (const line of block?.split('\n') ?? []) {
    const match = line.match(/^([A-Za-z-]+):\s*(.*?)\s*$/);

    if (match) {
      values[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
    }
  }

  return block === undefined ? undefined : values;
}

const market = read('.claude-plugin/marketplace.json');

for (const entry of market.plugins) {
  const dir = entry.source.replace(/^\.\//, '');
  const plugin = read(`${dir}/.claude-plugin/plugin.json`);

  expect(plugin.name === entry.name, `${entry.name}: plugin.json names another plugin`);
  expect(
    entry.version === undefined || entry.version === plugin.version,
    `${entry.name}: versions differ (marketplace ${entry.version}, plugin.json ${plugin.version})`,
  );

  for (const key of Object.keys(plugin)) {
    expect(allowedManifestKeys.has(key), `${entry.name}: plugin.json must not declare ${key}`);
  }

  for (const key of componentKeys) {
    expect(!(key in entry), `${entry.name}: the marketplace entry must not declare ${key}`);
  }

  for (const name of readdirSync(dir).filter((name) => name !== '.DS_Store')) {
    expect(allowedEntries.has(name), `${entry.name}: unexpected ${dir}/${name}`);
  }

  expect(
    JSON.stringify(read(`${dir}/.mcp.json`).mcpServers) === JSON.stringify(connector),
    `${entry.name}: .mcp.json must be the prd connector octarail (${connector.octarail.url}) and nothing else`,
  );

  const skillsDir = `${dir}/skills`;
  const skills = existsSync(skillsDir) ? readdirSync(skillsDir) : [];
  const named = new Set();

  expect(skills.length > 0, `${entry.name}: no skills`);

  for (const skill of skills) {
    const path = `${skillsDir}/${skill}/SKILL.md`;

    if (!existsSync(path)) {
      errors.push(`${entry.name}: ${skillsDir}/${skill} has no SKILL.md`);
      continue;
    }

    const text = readFileSync(path, 'utf8');
    const front = frontMatter(text);

    expect(front?.name === skill, `${path}: the front matter's name must be ${skill}`);
    expect(
      front?.description && !/^[|>]/.test(front.description),
      `${path}: the front matter needs a description on one line`,
    );

    const body = text.replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');

    for (const sentence of longSentences(`${front?.description ?? ''}\n${body}`)) {
      errors.push(`${path}: more than ${maxSentenceWords} words: "${sentence.slice(0, 60)}…"`);
    }

    for (const [token] of text.matchAll(/[A-Za-z0-9_-]+/g)) {
      const name = gatewayName(token);

      if (name === 'octarail_') {
        // The prefix itself, as in "the octarail_ tools".
      } else if (name.startsWith('octarail_')) {
        expect(gatewayTools.includes(name), `${path}: the gateway has no tool ${token}`);
        named.add(name);
      } else {
        expect(!removedTool.test(name), `${path}: names ${token}, a tool the gateway removed`);
      }
    }
  }

  expect(named.has(entryTool), `${entry.name}: no skill names ${entryTool}`);
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log('Plugins are fine.');
