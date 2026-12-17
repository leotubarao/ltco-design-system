import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDesign } from '../src/tokens/lib/design-file.ts';
import { runLint } from '../src/tokens/lib/official-cli.ts';
import { SHADOW_ROLES } from '../src/tokens/lib/roles.ts';

const { tokens, body } = readDesign('DESIGN.md');

const TYPE_SIZES = {
  'display-2xl': '6rem', 'display-xl': '4.5rem', 'display-lg': '3.75rem', 'display-mono': '3.75rem',
  'headline-lg': '3rem', 'headline-md': '2.25rem', 'headline-sm': '1.875rem',
  'title-lg': '1.5rem', 'title-md': '1.25rem',
  'body-lg': '1.125rem', 'body-md': '1rem', 'body-sm': '0.875rem',
  'label-md': '0.875rem', 'label-sm': '0.75rem',
  overline: '0.75rem', code: '0.875rem', 'data-xl': '3rem', 'data-lg': '1.875rem', 'data-md': '1.25rem',
  'slide-title': '6rem', 'slide-heading': '4rem', 'slide-body': '2rem', 'slide-caption': '1.5rem',
};

test('tipografia usa só IBM Plex Sans e IBM Plex Mono', () => {
  for (const [name, t] of Object.entries(tokens.typography)) {
    assert.ok(['IBM Plex Sans', 'IBM Plex Mono'].includes(t.fontFamily), `${name}: ${t.fontFamily}`);
  }
});

test('tokens de tipografia e tamanhos seguem a spec', () => {
  assert.deepEqual(Object.keys(tokens.typography).sort(), Object.keys(TYPE_SIZES).sort());
  for (const [name, size] of Object.entries(TYPE_SIZES)) assert.equal(tokens.typography[name].fontSize, size, name);
  for (const name of ['overline', 'code', 'data-xl', 'data-lg', 'data-md', 'display-mono']) {
    assert.equal(tokens.typography[name].fontFamily, 'IBM Plex Mono', name);
  }
  assert.equal(tokens.typography['display-mono'].fontWeight, 700);
  assert.equal(tokens.typography.overline.letterSpacing, '0.08em');
  for (const name of ['data-xl', 'data-lg', 'data-md']) assert.equal(tokens.typography[name].fontFeature, '"tnum"');
  for (const t of Object.values(tokens.typography)) {
    assert.match(String(t.lineHeight), /rem$/);
    assert.match(String(t.letterSpacing), /em$/);
    assert.ok(t.fontWeight);
  }
});

test('raios, espaçamentos e durações exatos', () => {
  assert.deepEqual(tokens.rounded, { none: '0px', xs: '2px', sm: '4px', md: '6px', lg: '8px', xl: '12px', '2xl': '16px', full: '9999px' });
  assert.deepEqual(tokens.spacing, {
    'gutter-mobile': '16px', gutter: '24px', 'section-sm': '64px', 'section-md': '96px', 'section-lg': '128px',
    'stack-xs': '8px', 'stack-sm': '16px', 'stack-md': '24px', 'stack-lg': '40px', 'stack-xl': '64px',
    'container-text': '720px', 'container-content': '1280px', 'container-wide': '1440px',
    sidebar: '256px', 'sidebar-collapsed': '64px', topbar: '56px',
    'slide-margin-x': '96px', 'slide-margin-y': '80px', 'slide-gutter': '32px',
  });
  assert.deepEqual(tokens.duration, { instant: '80ms', fast: '150ms', base: '240ms', slow: '400ms', slower: '640ms', 'cursor-blink': '530ms' });
  assert.deepEqual(tokens.easing, {
    standard: 'cubic-bezier(0.2, 0, 0, 1)', enter: 'cubic-bezier(0, 0, 0, 1)',
    exit: 'cubic-bezier(0.3, 0, 1, 1)', emphasized: 'cubic-bezier(0.2, 0, 0, 1.2)',
  });
});

test('papéis de movimento resolvem para duração e curva', () => {
  assert.deepEqual(tokens.motion['state-change'], { duration: '150ms', delay: '0ms', timingFunction: 'cubic-bezier(0.2, 0, 0, 1)' });
  assert.deepEqual(tokens.motion['surface-enter'], { duration: '240ms', delay: '0ms', timingFunction: 'cubic-bezier(0, 0, 0, 1)' });
  assert.deepEqual(tokens.motion['surface-exit'], { duration: '150ms', delay: '0ms', timingFunction: 'cubic-bezier(0.3, 0, 1, 1)' });
  assert.deepEqual(tokens.motion['page-transition'], { duration: '400ms', delay: '0ms', timingFunction: 'cubic-bezier(0.2, 0, 0, 1)' });
});

test('elevação: glow e sombras por modo', () => {
  assert.equal(tokens.elevation.glow, '0 15px 26px -6px rgb(24 24 232 / 0.45)');
  for (const mode of ['light', 'dark']) for (const role of SHADOW_ROLES) assert.ok(tokens.elevation[`${mode}-${role}`], `${mode}-${role}`);
});

test('seções do corpo na ordem canônica', () => {
  const headings = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  const expected = ['Overview', 'Colors', 'Typography', 'Layout', 'Elevation & Depth', 'Shapes', 'Motion & Micro-interaction', 'Voice & Content Strategy'];
  assert.deepEqual(headings.slice(0, expected.length), expected);
});

test('lint sem erros e sem aviso de ordem de seções', async () => {
  const { errors, findings } = await runLint('DESIGN.md');
  assert.equal(errors, 0);
  assert.deepEqual(findings.filter((f) => f.rule === 'section-order'), []);
});
