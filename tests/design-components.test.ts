import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDesign } from '../src/tokens/lib/design-file.ts';
import { runLint } from '../src/tokens/lib/official-cli.ts';

const COMPONENTS = [
  'button-primary', 'button-primary-hover', 'button-secondary', 'button-outline', 'button-ghost', 'button-accent', 'button-danger', 'button-sm', 'button-lg',
  'input', 'input-error', 'checkbox', 'switch',
  'badge', 'alert-success', 'alert-warning', 'alert-danger', 'alert-info', 'toast',
  'card', 'tabs', 'nav-top', 'nav-sidebar', 'table-header', 'table-row', 'dialog', 'menu', 'tooltip', 'avatar',
  'kpi', 'code-block', 'slide',
];
const ALLOWED = new Set(['backgroundColor', 'textColor', 'typography', 'rounded', 'padding', 'size', 'height', 'width']);

test('componentes da spec presentes e só com propriedades permitidas', () => {
  const { raw } = readDesign('DESIGN.md');
  for (const name of COMPONENTS) assert.ok(raw.components?.[name], `componente ausente: ${name}`);
  for (const [name, props] of Object.entries(raw.components)) {
    for (const key of Object.keys(props)) assert.ok(ALLOWED.has(key), `${name}.${key} não é permitido`);
  }
});

test('cores de componentes referenciam papéis do tema light', () => {
  const { raw } = readDesign('DESIGN.md');
  for (const [name, props] of Object.entries(raw.components)) {
    for (const key of ['backgroundColor', 'textColor']) {
      if (props[key]) assert.match(props[key], /^\{colors\.(light|theme-electric|theme-signal)-[a-z0-9-]+\}$/, `${name}.${key}`);
    }
  }
});

test('lint sem erros e sem falha de contraste nos componentes', async () => {
  const { errors, findings } = await runLint('DESIGN.md');
  assert.equal(errors, 0, JSON.stringify(findings.filter((f) => f.severity === 'error')));
  assert.deepEqual(findings.filter((f) => f.rule === 'contrast-ratio').map((f) => f.message), []);
});

test('seções Components e Do\'s and Don\'ts no fim, nesta ordem', () => {
  const { body } = readDesign('DESIGN.md');
  const headings = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  assert.deepEqual(headings.slice(-2), ['Components', "Do's and Don'ts"]);
});
