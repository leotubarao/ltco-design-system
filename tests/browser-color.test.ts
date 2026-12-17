import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrast, parseRgb, toHex } from '../src/scripts/lib/color.ts';

test('parseRgb lê rgb()/rgba() computados e devolve null para o resto', () => {
  assert.deepEqual(parseRgb('rgb(32, 32, 39)'), [32, 32, 39]);
  assert.deepEqual(parseRgb('rgba(24, 24, 232, 0.5)'), [24, 24, 232]);
  assert.equal(parseRgb('transparent'), null);
});

test('toHex e contrast seguem a v1', () => {
  assert.equal(toHex([32, 32, 39]), '#202027');
  assert.equal(contrast([255, 255, 255], [0, 0, 0]).toFixed(2), '21.00');
  assert.equal(contrast([24, 24, 232], [255, 255, 255]).toFixed(2), '8.99');
});
