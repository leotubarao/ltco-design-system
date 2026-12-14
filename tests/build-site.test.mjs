import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildSite, PAGES, renderExamples, renderIcons } from '../scripts/build-site.mjs';

const OUT = 'tests/.tmp/site';

test('PAGES lista as páginas do site na ordem da navegação', () => {
  assert.deepEqual(PAGES.map((p) => p.file), ['index.html', 'fundamentos.html', 'componentes.html', 'dados.html', 'slides.html']);
});

test('buildSite monta páginas, navegação, sumário e assets', async () => {
  rmSync(OUT, { recursive: true, force: true });
  const { pages } = await buildSite({ srcDir: 'tests/fixtures/site-src', outDir: OUT, compileCss: false });
  assert.deepEqual(pages, ['index.html', 'fundamentos.html']);

  const index = readFileSync(join(OUT, 'index.html'), 'utf8');
  assert.match(index, /<title>Visão geral<\/title>/);
  assert.match(index, /<a [^>]*href="index\.html"[^>]*aria-current="page"/);
  assert.doesNotMatch(index, /<a [^>]*href="fundamentos\.html"[^>]*aria-current="page"/);
  assert.ok(!index.includes('componentes.html'), 'só páginas existentes entram na navegação');
  const toc = index.slice(index.indexOf('<aside>'), index.indexOf('</aside>'));
  assert.ok(toc.indexOf('href="#alpha"') >= 0 && toc.indexOf('href="#alpha"') < toc.indexOf('href="#beta"'));
  assert.match(toc, />Alfa</);

  for (const f of ['assets/ltco/ltco.css', 'assets/ltco/fonts.css', 'assets/ltco/tokens.json', 'assets/ltco/theme-init.js', 'assets/ltco/DESIGN.md', 'assets/logo/ltco-symbol.svg', 'assets/site.js', '.nojekyll']) {
    assert.ok(existsSync(join(OUT, f)), `ausente: ${f}`);
  }
});

test('sumário aceita data-nav antes do id e o conteúdo preserva $ literal', () => {
  const html = readFileSync(join(OUT, 'fundamentos.html'), 'utf8');
  assert.match(html.slice(html.indexOf('<aside>'), html.indexOf('</aside>')), /href="#cores"[^>]*>Cores</);
  assert.ok(html.includes('{"$value": "#1818E8", "x": "$&amp;", "y": "$\'"}'), 'padrões $ do replace não podem ser interpretados');
});

test('páginas reais do site-src têm links relativos que resolvem', async () => {
  const out = 'tests/.tmp/site-real';
  rmSync(out, { recursive: true, force: true });
  const { pages } = await buildSite({ outDir: out });
  assert.ok(pages.includes('index.html') && pages.includes('fundamentos.html'));
  for (const page of pages) {
    const html = readFileSync(join(out, page), 'utf8');
    assert.ok(!html.includes('{{'), `${page}: placeholder não substituído`);
    for (const m of html.matchAll(/<(a|link|script|img)\b[^>]*\b(href|src)="([^"]+)"[^>]*>/g)) {
      const [tag, , , url] = m;
      if (/rel="external"/.test(tag)) continue;
      assert.ok(!url.startsWith('/') && !/^[a-z]+:/i.test(url), `${page}: link não relativo ${url}`);
      const [path, hash] = url.split('#');
      if (path) assert.ok(existsSync(resolve(out, path)), `${page}: ${url} não existe`);
      if (hash && !path) assert.ok(html.includes(`id="${hash}"`), `${page}: âncora #${hash} não existe`);
    }
  }
});

test('links e recursos das páginas são relativos e resolvem dentro do site', () => {
  for (const page of ['index.html', 'fundamentos.html']) {
    const html = readFileSync(join(OUT, page), 'utf8');
    for (const m of html.matchAll(/<(a|link|script|img)\b[^>]*\b(href|src)="([^"]+)"[^>]*>/g)) {
      const [tag, , , url] = m;
      if (/rel="external"/.test(tag)) continue;
      assert.ok(!url.startsWith('/') && !/^[a-z]+:/i.test(url), `${page}: link não relativo ${url}`);
      const path = url.split('#')[0];
      if (path) assert.ok(existsSync(resolve(OUT, path)), `${page}: ${url} não existe`);
    }
  }
});

test('renderIcons troca {{icon:nome classes}} pelo SVG do Lucide com traço 1.5', () => {
  const out = renderIcons('<button>{{icon:check size-4 text-fg}} Ok</button>');
  assert.match(out, /<svg class="lucide lucide-check size-4 text-fg"[^>]*stroke-width="1\.5"[^>]*aria-hidden="true"[^>]*>/);
  assert.match(out, /<path d="M20 6 9 17l-5-5" \/>/);
  assert.ok(!out.includes('{{'));
  assert.throws(() => renderIcons('{{icon:nao-existe}}'), /ícone Lucide "nao-existe" não encontrado/);
});

test('renderExamples mostra o HTML ao vivo e o mesmo HTML escapado num bloco de código', () => {
  const src = `<example preview="gap-2">
      <button class="btn" disabled>Salvar & sair</button>
      {{icon:check size-4}}
    </example>`;
  const out = renderExamples(src);
  assert.match(out, /<div class="example-preview gap-2">/);
  assert.ok(out.includes('<button class="btn" disabled>Salvar & sair</button>'), 'preview com HTML real');
  assert.ok(out.includes('&lt;button class=&quot;btn&quot; disabled&gt;Salvar &amp; sair&lt;/button&gt;\n'), 'código escapado e sem indentação comum');
  assert.ok(out.includes('&lt;svg class=&quot;size-4&quot; aria-hidden=&quot;true&quot;&gt;&lt;!-- Lucide: check --&gt;&lt;/svg&gt;'), 'ícone resumido no código');
  assert.match(out, /<pre class="code example-code" tabindex="0"><code>/);
  assert.ok(!out.includes('<example'));
});

test('buildSite remove do outDir o que não é mais gerado (página apagada, asset antigo)', async () => {
  const out = 'tests/.tmp/site-stale';
  rmSync(out, { recursive: true, force: true });
  await buildSite({ srcDir: 'tests/fixtures/site-src', outDir: out, compileCss: false });
  writeFileSync(join(out, 'pagina-removida.html'), '<!doctype html>');
  writeFileSync(join(out, 'assets/ltco/arquivo-antigo.css'), '');
  await buildSite({ srcDir: 'tests/fixtures/site-src', outDir: out, compileCss: false });
  assert.ok(!existsSync(join(out, 'pagina-removida.html')));
  assert.ok(!existsSync(join(out, 'assets/ltco/arquivo-antigo.css')));
  assert.ok(existsSync(join(out, 'index.html')));
  await assert.rejects(buildSite({ srcDir: 'tests/fixtures/site-src', outDir: '../ltco-design-system-copia', compileCss: false }), /outDir inválido/);
  await assert.rejects(buildSite({ srcDir: 'tests/fixtures/site-src', outDir: '.', compileCss: false }), /outDir inválido/);
});
