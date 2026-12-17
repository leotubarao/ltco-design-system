import { test } from 'node:test';
import assert from 'node:assert/strict';
import { niceScale, numberFmt, tickLabel } from '../src/scripts/lib/chart-scale.ts';

test('niceScale escolhe o teto mais justo entre 4 e 6 marcas (eixo 0–30 mil da v1)', () => {
  assert.deepEqual(niceScale(26300), { step: 5000, max: 30000 });
  assert.deepEqual(niceScale(820), { step: 250, max: 1000 });
});

test('rótulos em pt-BR: compactos a partir de 10 mil', () => {
  assert.equal(numberFmt.format(17600), '17.600');
  assert.equal(tickLabel(30000, 30000), '30\u00a0mil');
  assert.equal(tickLabel(800, 1000), '800');
});
