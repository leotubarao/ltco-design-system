import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDesign } from '../src/tokens/lib/design-file.ts';
import { runLint, exportFormat } from '../src/tokens/lib/official-cli.ts';

const minimal = 'tests/fixtures/minimal.md';
const nested = 'tests/fixtures/nested.md';
const circular = 'tests/fixtures/circular.md';

test('readDesign resolve referências {group.name}', () => {
  const { tokens, raw } = readDesign(minimal);
  assert.equal(tokens.colors['light-bg'], '#FFFFFF');
  assert.equal(raw.colors['light-bg'], '{colors.white}');
  assert.equal(tokens.components['button-primary'].backgroundColor, '#1818E8');
  assert.equal(tokens.components['button-primary'].rounded, '6px');
});

test('readDesign devolve o corpo markdown após o front matter', () => {
  const { body } = readDesign(minimal);
  assert.ok(body.startsWith('## Overview'), body.slice(0, 40));
});

test('readDesign lança erro em referência circular', () => {
  assert.throws(() => readDesign(circular), /circular/i);
});

test('readDesign lança erro em referência inexistente', async () => {
  const fs = await import('node:fs');
  fs.mkdirSync('tests/.tmp', { recursive: true });
  const p = 'tests/.tmp/missing-ref.md';
  fs.writeFileSync(p, '---\nname: x\ncolors:\n  primary: "{colors.nada}"\n---\n\n## Overview\n');
  assert.throws(() => readDesign(p), /não encontrado/);
});

test('runLint não acusa erros na fixture mínima', async () => {
  const result = await runLint(minimal);
  assert.equal(result.errors, 0);
  assert.ok(Array.isArray(result.findings));
});

test('exportFormat css-tailwind gera @theme com as cores', async () => {
  const css = await exportFormat(minimal, 'css-tailwind');
  assert.match(css, /--color-primary: #1818e8/);
});

test('exportFormat rejeita token aninhado com a mensagem do CLI', async () => {
  await assert.rejects(exportFormat(nested, 'css-tailwind'), /INVALID_TOKEN_NAME/);
});
