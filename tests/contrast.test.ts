import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { stringify } from 'yaml';
import { THEMES, ROLES, CHART_ROLES, SHADOW_ROLES, STATUS, REQUIRED_PAIRS } from '../src/tokens/lib/roles.ts';
import { missingRoles, checkContrast, formatFailure } from '../src/tokens/lib/contrast.ts';

const BASE = {
  bg: '#FFFFFF', 'bg-subtle': '#F3F4F8', surface: '#FFFFFF', 'surface-raised': '#FFFFFF', inset: '#FAFAFD',
  fg: '#202027', 'fg-muted': '#54545C', 'fg-subtle': '#A0A1A9', border: '#E4E4EB', 'border-strong': '#73747B',
  primary: '#1818E8', 'primary-hover': '#1023B4', 'on-primary': '#FFFFFF', link: '#1818E8', 'fg-brand': '#1818E8',
  accent: '#FCE803', 'on-accent': '#202027', ring: '#1818E8',
};
for (const s of ['success', 'warning', 'danger', 'info']) {
  Object.assign(BASE, { [`${s}-fg`]: '#202027', [`${s}-bg`]: '#F3F4F8', [`${s}-border`]: '#E4E4EB', [`${s}-solid`]: '#202027', [`on-${s}`]: '#FFFFFF' });
}

function validTokens() {
  const colors: Record<string, string> = {};
  for (const theme of THEMES) for (const [role, value] of Object.entries(BASE)) colors[`${theme}-${role}`] = value;
  for (const theme of ['light', 'dark']) for (const role of CHART_ROLES) colors[`${theme}-${role}`] = '#1818E8';
  return { colors };
}

test('constantes de papéis seguem a spec', () => {
  assert.deepEqual(THEMES, ['light', 'dark', 'theme-electric', 'theme-signal']);
  assert.deepEqual(STATUS, ['success', 'warning', 'danger', 'info']);
  assert.equal(ROLES.length, 38);
  assert.deepEqual(ROLES.slice(0, 18), Object.keys(BASE).slice(0, 18));
  assert.deepEqual(CHART_ROLES, ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6', 'chart-7', 'chart-8']);
  assert.deepEqual(SHADOW_ROLES, ['shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-lg']);
  assert.ok(REQUIRED_PAIRS.some((p) => p.fg === 'ring' && p.bg === 'surface' && p.min === 3 && p.themes.length === 4));
  assert.ok(REQUIRED_PAIRS.some((p) => p.fg === 'chart-8' && p.bg === 'bg' && p.min === 3 && p.themes.join() === 'light,dark'));
  assert.ok(REQUIRED_PAIRS.some((p) => p.fg === 'danger-fg' && p.bg === 'bg' && p.min === 4.5 && p.themes.join() === 'light,dark'));
});

test('tokens válidos não geram falhas nem papéis ausentes', () => {
  assert.deepEqual(checkContrast(validTokens()), []);
  assert.deepEqual(missingRoles(validTokens()), []);
});

test('amarelo como link no light é reprovado e formatado em pt-BR', () => {
  const tokens = validTokens();
  tokens.colors['light-link'] = '#FCE803';
  const failure = checkContrast(tokens).find((f) => f.theme === 'light' && f.fg === 'link' && f.bg === 'bg');
  assert.ok(failure, 'falha light link/bg esperada');
  assert.ok(Math.abs(failure.ratio - 1.26) < 0.01);
  assert.equal(formatFailure(failure), 'light: link sobre bg = 1.26:1 (mín. 4.5)');
});

test('papel ausente é listado por missingRoles', () => {
  const tokens = validTokens();
  delete tokens.colors['dark-ring'];
  delete tokens.colors['light-chart-3'];
  const missing = missingRoles(tokens);
  assert.ok(missing.includes('dark-ring'));
  assert.ok(missing.includes('light-chart-3'));
  assert.ok(!missing.some((m) => m.startsWith('theme-electric-chart')));
});

test('CLI check-contrast sai com 1 e imprime a falha', () => {
  mkdirSync('tests/.tmp', { recursive: true });
  const tokens = validTokens();
  tokens.colors['light-link'] = '#FCE803';
  const path = 'tests/.tmp/contrast-fail.md';
  writeFileSync(path, `---\n${stringify({ name: 'falha', ...tokens })}---\n\n## Overview\n`);
  const run = spawnSync('node', ['src/tokens/contrast.ts', path], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stdout + run.stderr, /light: link sobre bg = 1\.26:1 \(mín\. 4\.5\)/);
});
