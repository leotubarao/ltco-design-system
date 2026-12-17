import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import vm from 'node:vm';
import { build, compileThemeInit, FONT_FILES } from '../src/tokens/build.ts';

const OUT = 'tests/.tmp/dist-parity';

before(async () => {
  rmSync(OUT, { recursive: true, force: true });
  await build({ outDir: OUT });
});

test('dist gerado em TS é igual ao da v1, fora o caminho do gerador', () => {
  for (const f of ['tokens.json', 'theme.css', 'modes.css', 'base.css', 'fonts.css', 'ltco.css']) {
    const v1 = readFileSync(`tests/fixtures/v1/dist/${f}`, 'utf8').replaceAll('scripts/build.mjs', 'src/tokens/build.ts');
    assert.equal(readFileSync(`${OUT}/${f}`, 'utf8'), v1, f);
  }
  assert.deepEqual(readdirSync(`${OUT}/fonts`).sort(), FONT_FILES.map((f) => f.file).sort());
});

test('theme-init compilado é script clássico e é o que vai para o dist', () => {
  const js = compileThemeInit(readFileSync('src/theme-init.ts', 'utf8'));
  assert.doesNotMatch(js, /^\s*(import|export)\b/m);
  assert.doesNotThrow(() => new vm.Script(js));
  assert.equal(readFileSync(`${OUT}/theme-init.js`, 'utf8'), js);
});
