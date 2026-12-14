import assert from 'node:assert/strict';
import { test } from 'node:test';
import { skillFrontMatter } from './front-matter.mjs';

const skill = (...lines) => ['---', ...lines, '---', '', '# Body', ''].join('\n');
const errors = (text) => skillFrontMatter(text).errors;

test('takes the front matter of the plugin skill', () => {
  const { values, errors: found } = skillFrontMatter(
    skill(
      'name: tentacle',
      'description: Use before the first call to a tool of the octarail gateway, an MCP server whose tools include octarail_list_integrations. Keep to it for the full task.',
    ),
  );

  assert.deepEqual(found, []);
  assert.equal(values.name, 'tentacle');
  assert.match(values.description, /^Use before the first call/);
});

test('refuses an unquoted ": " in a value (the description of f3fed53)', () => {
  const found = errors(
    skill(
      'name: tentacle',
      'description: Use before the first call to a tool of the octarail gateway, an MCP server whose tools include octarail_list_skills. Keep to it for the full task. It gives the order of work with an integration: get and read its skills, connect it, and upload files.',
    ),
  );

  assert.equal(found.length, 1);
  assert.match(found[0], /not valid YAML/);
});

test('takes ": " in a quoted value', () => {
  assert.deepEqual(errors(skill('name: tentacle', 'description: "Order of work: list, read, act."')), []);
});

test('takes CRLF line ends', () => {
  assert.deepEqual(errors(skill('name: tentacle', 'description: Short.').replace(/\n/g, '\r\n')), []);
});

test('refuses an unclosed quote, a duplicate key and a value that starts with an indicator', () => {
  assert.match(errors(skill('name: tentacle', 'description: "Short.'))[0], /not valid YAML/);
  assert.match(errors(skill('name: tentacle', 'description: One.', 'description: Two.'))[0], /not valid YAML/);
  assert.match(errors(skill('name: tentacle', 'description: @gateway'))[0], /not valid YAML/);
});

test('refuses a description on more than one line', () => {
  assert.match(errors(skill('name: tentacle', 'description: >', '  Short.'))[0], /one line/);
  assert.match(errors(skill('name: tentacle', 'description: Short', '  and more.'))[0], /one line/);
});

test('refuses a missing, empty or non-string value', () => {
  assert.match(errors(skill('description: Short.'))[0], /needs name/);
  assert.match(errors(skill('name: tentacle', 'description: ""'))[0], /needs description/);
  assert.match(errors(skill('name: 42', 'description: Short.'))[0], /needs name/);
});

test('refuses a text without front matter', () => {
  assert.match(errors('# Body\n')[0], /no front matter/);
});
