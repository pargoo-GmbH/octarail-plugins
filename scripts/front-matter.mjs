// The front matter of a SKILL.md, parsed as YAML, the way clients read it.
import { isMap, isScalar, parseDocument } from 'yaml';

/**
 * `name` and `description` of a SKILL.md's front matter: strings that are not empty, each on one line. Returns the
 * values found and the problems; any problem means a client may not load the skill.
 */
export function skillFrontMatter(text) {
  const block = text
    .replace(/\r\n/g, '\n')
    .match(/^---\n([\s\S]*?)\n---(?:\n|$)/)?.[1];

  if (block === undefined) {
    return { values: {}, errors: ['no front matter between --- lines'] };
  }

  const document = parseDocument(block, { uniqueKeys: true });

  if (document.errors.length > 0) {
    return {
      values: {},
      errors: document.errors.map(
        (error) => `the front matter is not valid YAML: ${error.message.split('\n')[0]}`,
      ),
    };
  }

  if (!isMap(document.contents)) {
    return { values: {}, errors: ['the front matter is not a mapping'] };
  }

  const values = {};
  const errors = [];

  for (const key of ['name', 'description']) {
    const node = document.get(key, true);

    if (!isScalar(node) || typeof node.value !== 'string' || node.value.trim() === '') {
      errors.push(`the front matter needs ${key} as a string that is not empty`);
    } else if (block.slice(node.range[0], node.range[1]).includes('\n') || node.value.includes('\n')) {
      errors.push(`the front matter's ${key} must be on one line`);
    } else {
      values[key] = node.value;
    }
  }

  return { values, errors };
}
