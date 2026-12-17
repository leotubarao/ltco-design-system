import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDesign } from '../src/tokens/lib/design-file.ts';
import { runLint } from '../src/tokens/lib/official-cli.ts';
import { makeRamp } from '../src/tokens/lib/color.ts';
import { RAMP_SPECS } from '../src/tokens/lib/ramps.ts';
import { missingRoles, checkContrast, formatFailure } from '../src/tokens/lib/contrast.ts';

const { tokens, raw } = readDesign('DESIGN.md');
const c = tokens.colors;

test('cores oficiais e neutros-âncora exatos', () => {
  assert.equal(c['electric-600'], '#1818E8');
  assert.equal(c['carbon-900'], '#202027');
  assert.equal(c['signal-300'], '#FCE803');
  assert.equal(c['carbon-100'], '#F3F4F8');
  assert.equal(c['carbon-950'], '#161619');
  assert.equal(c.white, '#FFFFFF');
  assert.equal(c.primary, '#1818E8');
  assert.equal(c['on-primary'], '#FFFFFF');
});

test('rampas do DESIGN.md batem com o gerador', () => {
  for (const [name, spec] of Object.entries(RAMP_SPECS)) {
    const ramp = makeRamp(spec);
    for (const step of spec.steps) assert.equal(raw.colors[`${name}-${step}`], ramp[step], `${name}-${step}`);
  }
});

test('papéis-chave mapeados conforme a spec', () => {
  assert.equal(c['light-primary'], '#1818E8');
  assert.equal(c['dark-primary'], '#1818E8');
  assert.equal(c['light-bg'], '#FFFFFF');
  assert.equal(c['dark-bg'], '#202027');
  assert.equal(c['dark-bg-subtle'], '#161619');
  assert.equal(c['light-accent'], '#FCE803');
  assert.equal(c['theme-electric-bg'], '#1818E8');
  assert.equal(c['theme-signal-bg'], '#FCE803');
  assert.equal(c['theme-electric-primary'], '#FFFFFF');
  assert.equal(c['theme-electric-on-primary'], '#1818E8');
  assert.equal(c['theme-electric-ring'], '#FCE803');
  assert.equal(c['theme-signal-primary'], '#202027');
  assert.equal(c['theme-signal-link'], '#1818E8');
});

test('papéis escritos como referências a rampas', () => {
  assert.equal(raw.colors['dark-bg'], '{colors.carbon-900}');
});

test('nenhum papel ausente e todos os pares passam no contraste', () => {
  assert.deepEqual(missingRoles(tokens), []);
  assert.deepEqual(checkContrast(tokens).map(formatFailure), []);
});

test('lint oficial sem erros', async () => {
  assert.equal((await runLint('DESIGN.md')).errors, 0);
});
