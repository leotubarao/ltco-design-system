import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDesign } from '../src/tokens/lib/design-file.ts';
import { filterOfficialTheme, buildThemeAdditions } from '../src/tokens/lib/theme.ts';
import { buildModes } from '../src/tokens/lib/modes.ts';
import { buildTypeUtilities } from '../src/tokens/lib/type-utilities.ts';
import { build } from '../src/tokens/build.ts';

const { tokens } = readDesign('DESIGN.md');
const TMP = 'tests/.tmp';
const OUT = `${TMP}/dist`;

/** Extrai o corpo de um bloco CSS pelo seletor exato. */
const block = (css: string, selector: string) => {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `bloco ${selector} ausente`);
  return css.slice(start, css.indexOf('}', start));
};

test('filterOfficialTheme mantém rampas e descarta papéis e famílias por token', () => {
  const sample = `@theme {
  --color-primary: #1818e8;
  --color-light-bg: #ffffff;
  --color-theme-electric-bg: #1818e8;
  --color-electric-600: #1818e8;
  --color-carbon-850: #27272e;
  --color-white: #ffffff;
  --font-body-md: "IBM Plex Sans";
  --text-body-md: 1rem;
  --leading-body-md: 1.5rem;
  --tracking-body-md: 0em;
  --font-weight-body-md: 400;
  --radius-md: 6px;
  --spacing-gutter: 24px;
  --spacing-container-prose: 720px;
}`;
  const out = filterOfficialTheme(sample);
  assert.match(out, /^@theme static \{/);
  assert.match(out, /--color-\*: initial;/);
  for (const keep of ['--color-electric-600', '--color-carbon-850', '--color-white', '--text-body-md', '--leading-body-md', '--tracking-body-md', '--radius-md', '--spacing-gutter']) {
    assert.ok(out.includes(keep), `deveria manter ${keep}`);
  }
  for (const drop of ['--color-primary', '--color-light-bg', '--color-theme-electric-bg', '--font-body-md', '--font-weight-body-md', '--spacing-container-prose']) {
    assert.ok(!out.includes(`${drop}:`), `deveria remover ${drop}`);
  }
});

test('buildThemeAdditions gera fontes, entrelinhas, containers, curvas, durações e glow', () => {
  const css = buildThemeAdditions(tokens);
  assert.match(css, /--font-sans: "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif;/);
  assert.match(css, /--font-mono: "IBM Plex Mono", ui-monospace, monospace;/);
  assert.match(css, /--text-body-md--line-height: 1\.5rem;/);
  assert.match(css, /--text-overline--letter-spacing: 0\.08em;/);
  assert.match(css, /--text-display-mono--font-weight: 700;/);
  assert.match(css, /--container-text: 720px;/);
  assert.match(css, /--ease-standard: cubic-bezier\(0\.2, 0, 0, 1\);/);
  assert.match(css, /--duration-fast: 150ms;/);
  assert.match(css, /--transition-duration-fast: var\(--duration-fast\);/);
  assert.match(css, /--shadow-glow: 0 15px 26px -6px rgb\(24 24 232 \/ 0\.45\);/);
});

test('buildModes define papéis por tema e o mapeamento @theme inline', () => {
  const css = buildModes(tokens);
  assert.match(block(css, ':root, .light'), /--ltco-bg: #FFFFFF;/);
  assert.match(block(css, ':root, .light'), /color-scheme: light;/);
  assert.match(block(css, '.dark'), /--ltco-bg: #202027;/);
  assert.match(block(css, '.dark'), /--ltco-shadow-md: /);
  assert.match(block(css, '.theme-electric'), /--ltco-bg: #1818E8;/);
  assert.match(block(css, '.theme-signal'), /--ltco-bg: #FCE803;/);
  assert.ok(!block(css, '.theme-electric').includes('--ltco-chart-1'), 'tema de superfície não redefine gráficos');
  assert.match(css, /--color-bg: var\(--ltco-bg\);/);
  assert.match(css, /--color-chart-8: var\(--ltco-chart-8\);/);
  assert.match(css, /--shadow-md: var\(--ltco-shadow-md\);/);
  const island = block(css, '.light, .dark, .theme-electric, .theme-signal');
  assert.match(island, /--color-fg: var\(--ltco-fg\);/, 'ilhas de tema recalculam --color-*');
  assert.match(island, /--color-chart-1: var\(--ltco-chart-1\);/);
  assert.match(island, /--shadow-lg: var\(--ltco-shadow-lg\);/);
  assert.ok(css.indexOf(':root, .light {') < css.indexOf('.dark {'));
  assert.ok(css.indexOf('.dark {') < css.indexOf('.theme-electric {'));
  assert.ok(css.indexOf('.theme-electric {') < css.indexOf('.theme-signal {'));
});

test('buildTypeUtilities gera utilitários compostos type-*', () => {
  const css = buildTypeUtilities(tokens);
  const overline = css.slice(css.indexOf('@utility type-overline'), css.indexOf('}', css.indexOf('@utility type-overline')));
  assert.match(overline, /font-family: var\(--font-mono\);/);
  assert.match(overline, /text-transform: uppercase;/);
  const data = css.slice(css.indexOf('@utility type-data-lg'), css.indexOf('}', css.indexOf('@utility type-data-lg')));
  assert.match(data, /font-variant-numeric: tabular-nums;/);
  assert.match(css, /@utility type-body-md \{[^}]*font-family: var\(--font-sans\);/);
  assert.equal((css.match(/@utility type-/g) ?? []).length, Object.keys(tokens.typography).length);
});

test('build gera o dist completo', async () => {
  rmSync(OUT, { recursive: true, force: true });
  await build({ designPath: 'DESIGN.md', outDir: OUT });
  for (const f of ['tokens.json', 'theme.css', 'modes.css', 'base.css', 'fonts.css', 'ltco.css', 'theme-init.js']) assert.ok(existsSync(join(OUT, f)), f);
  const fonts = readdirSync(join(OUT, 'fonts')).filter((f) => f.endsWith('.woff2'));
  assert.ok(fonts.length >= 18, `fontes: ${fonts.length}`);
  const dtcg = JSON.parse(readFileSync(join(OUT, 'tokens.json'), 'utf8'));
  assert.equal(dtcg.color['electric-600'].$value.hex, '#1818e8');
  assert.deepEqual(dtcg.duration.fast, { $type: 'duration', $value: { value: 150, unit: 'ms' } });
  assert.deepEqual(dtcg.cubicBezier.standard, { $type: 'cubicBezier', $value: [0.2, 0, 0, 1] });
  const ltco = readFileSync(join(OUT, 'ltco.css'), 'utf8');
  assert.match(ltco, /@import "tailwindcss";[\s\S]*@import "\.\/theme\.css";[\s\S]*@import "\.\/modes\.css";[\s\S]*@import "\.\/base\.css";/);
  const base = readFileSync(join(OUT, 'base.css'), 'utf8');
  assert.match(base, /@custom-variant dark \(&:where\(\.dark, \.dark \*\)\);/);
  assert.match(base, /prefers-reduced-motion: reduce/);
  assert.ok(!base.includes('@font-face'), 'fontes ficam em fonts.css, fora do pipeline do Tailwind');
  assert.ok(!ltco.includes('fonts.css'));
  const fontsCss = readFileSync(join(OUT, 'fonts.css'), 'utf8');
  const urls = [...fontsCss.matchAll(/url\("([^"]+\.woff2)"\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 18);
  for (const u of urls) assert.ok(existsSync(resolve(OUT, u)), `fonte não resolve a partir de fonts.css: ${u}`);
});

test('RF4: token inválido falha e preserva o dist existente', async () => {
  const keep = `${TMP}/dist-keep`;
  rmSync(keep, { recursive: true, force: true });
  mkdirSync(keep, { recursive: true });
  writeFileSync(join(keep, 'sentinel.txt'), 'intacto');
  await assert.rejects(build({ designPath: 'tests/fixtures/nested.md', outDir: keep }), /INVALID_TOKEN_NAME|electric\.50/);
  assert.equal(readFileSync(join(keep, 'sentinel.txt'), 'utf8'), 'intacto');
  assert.ok(!readdirSync(TMP).some((f) => f.startsWith('dist-keep.tmp-')), 'temporário removido');
});

test('RF3: quebra de contraste no DESIGN.md falha nomeando tema e par', async () => {
  const broken = `${TMP}/DESIGN-contraste.md`;
  writeFileSync(broken, readFileSync('DESIGN.md', 'utf8').replace('light-link: "{colors.electric-600}"', 'light-link: "{colors.signal-300}"'));
  await assert.rejects(build({ designPath: broken, outDir: `${TMP}/dist-broken` }), /light: link sobre bg = 1\.26:1/);
  assert.ok(!existsSync(`${TMP}/dist-broken`));
});

test('RF2: projeto consumidor compila com papéis, tipografia e dark, sem url() quebrado', () => {
  const out = `${TMP}/consumer/out.css`;
  execFileSync('node_modules/.bin/tailwindcss', ['-i', 'tests/fixtures/consumer/input.css', '-o', out], { stdio: 'pipe' });
  const css = readFileSync(out, 'utf8');
  for (const sel of ['.bg-surface', '.type-body-md', '.type-overline', '.p-gutter', '.max-w-text', '.bg-electric-600', '.shadow-md', 'var(--font-sans)', '.duration-fast', '.ease-standard']) {
    assert.ok(css.includes(sel), `saída sem ${sel}`);
  }
  assert.match(css, /\.max-w-text \{\s*max-width: var\(--container-text\)/);
  assert.match(css, /\.dark/);
  for (const [, u] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    if (u.startsWith('data:')) continue;
    assert.ok(existsSync(resolve(dirname(out), u)), `url() não resolve a partir da saída: ${u}`);
  }
});
