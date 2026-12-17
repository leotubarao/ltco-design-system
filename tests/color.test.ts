import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';
import { toHex, contrastRatio, oklchOf, makeRamp } from '../src/tokens/lib/color.ts';
import { RAMP_SPECS, STEPS, stepsFor } from '../src/tokens/lib/ramps.ts';

const near = (actual: number, expected: number, tol: number, msg?: string) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${msg ?? ''} esperado ${expected}±${tol}, obtido ${actual}`);

const ramps = Object.fromEntries(Object.entries(RAMP_SPECS).map(([n, s]) => [n, makeRamp(s)]));

test('contrastRatio segue WCAG 2.x', () => {
  near(contrastRatio('#1818E8', '#FFFFFF'), 8.99, 0.01);
  near(contrastRatio('#FCE803', '#FFFFFF'), 1.26, 0.01);
  near(contrastRatio('#FCE803', '#202027'), 12.86, 0.01);
  assert.equal(contrastRatio('#FFFFFF', '#1818E8'), contrastRatio('#1818E8', '#FFFFFF'));
});

test('toHex normaliza para #RRGGBB maiúsculo', () => {
  assert.equal(toHex('#abc'), '#AABBCC');
  assert.equal(toHex('white'), '#FFFFFF');
});

test('âncoras oficiais saem exatas', () => {
  assert.equal(ramps.electric['600'], '#1818E8');
  assert.equal(ramps.signal['300'], '#FCE803');
  assert.equal(ramps.carbon['100'], '#F3F4F8');
  assert.equal(ramps.carbon['900'], '#202027');
  assert.equal(ramps.carbon['950'], '#161619');
});

test('toda rampa tem os 11 passos; carbon tem também o 850', () => {
  assert.deepEqual(STEPS, ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']);
  for (const [name, ramp] of Object.entries(ramps)) {
    for (const step of STEPS) assert.match(ramp[step] ?? '', /^#[0-9A-F]{6}$/, `${name}-${step}`);
  }
  assert.match(ramps.carbon['850'], /^#[0-9A-F]{6}$/);
  assert.deepEqual(Object.keys(RAMP_SPECS).sort(),
    ['carbon', 'cyan', 'electric', 'green', 'orange', 'pink', 'red', 'signal', 'violet']);
});

test('luminosidade OKLCH é estritamente decrescente em cada rampa', () => {
  for (const [name, ramp] of Object.entries(ramps)) {
    const ls = stepsFor(name).map((s) => oklchOf(ramp[s]).l);
    for (let i = 1; i < ls.length; i++) {
      assert.ok(ls[i] < ls[i - 1], `${name}: ${stepsFor(name)[i]} (${ls[i]}) não é mais escuro que ${stepsFor(name)[i - 1]} (${ls[i - 1]})`);
    }
  }
});

test('tons claros do electric preservam o matiz (gamut mapping sem distorção)', () => {
  for (const step of ['100', '200', '300', '400']) near(oklchOf(ramps.electric[step]).h, 266, 8, `electric-${step}`);
});

test('tons escuros do signal migram para o âmbar', () => {
  assert.ok(oklchOf(ramps.signal['700']).h < oklchOf(ramps.signal['300']).h - 15);
});

test('palette.ts imprime YAML com as rampas', () => {
  const out = execFileSync('node', ['src/tokens/palette.ts'], { encoding: 'utf8' });
  const parsed = parse(`colors:\n${out}`);
  assert.equal(parsed.colors['electric-600'], '#1818E8');
  assert.equal(parsed.colors['carbon-850'], ramps.carbon['850']);
  assert.equal(parsed.colors.white, '#FFFFFF');
  assert.ok(parsed.colors.black);
});
