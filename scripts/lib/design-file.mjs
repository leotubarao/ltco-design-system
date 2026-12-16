import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const REF = /^\{([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)\}$/;

/** Separa o front matter YAML (entre `---`) do corpo markdown. */
function splitFrontMatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error('DESIGN.md sem front matter YAML delimitado por ---');
  return { yaml: match[1], body: match[2].replace(/^\s+/, '') };
}

/** Resolve recursivamente valores `{group.name}` usando o próprio documento. */
function resolveTokens(raw) {
  const resolveRef = (value, stack) => {
    const m = typeof value === 'string' ? value.match(REF) : null;
    if (!m) return value;
    const key = `${m[1]}.${m[2]}`;
    if (stack.includes(key)) throw new Error(`Referência circular: ${[...stack, key].join(' → ')}`);
    const group = raw[m[1]];
    if (!group || !(m[2] in group)) throw new Error(`Token ${value} não encontrado`);
    return resolveRef(group[m[2]], [...stack, key]);
  };
  const walk = (node, stack) => {
    if (Array.isArray(node)) return node.map((n) => walk(n, stack));
    if (node && typeof node === 'object') {
      return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(v, stack)]));
    }
    return resolveRef(node, stack);
  };
  return walk(raw, []);
}

/**
 * Lê um DESIGN.md.
 * @returns {{ raw: object, tokens: object, body: string }}
 */
export function readDesign(path) {
  const { yaml, body } = splitFrontMatter(readFileSync(path, 'utf8'));
  const raw = parse(yaml) ?? {};
  return { raw, tokens: resolveTokens(raw), body };
}
