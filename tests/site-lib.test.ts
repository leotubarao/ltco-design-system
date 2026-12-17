import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildToc } from '../src/lib/toc.ts';
import { lucideSvg } from '../src/lib/icons.ts';
import { exampleCode } from '../src/lib/example-code.ts';
import { PAGES } from '../src/lib/nav.ts';
import { BASE, SITE, url } from '../src/lib/site.ts';

test('o site mora no caminho do repositório no GitHub Pages', () => {
  assert.equal(SITE, 'https://leotubarao.github.io');
  assert.equal(BASE, '/ltco-design-system');
  assert.equal(url('/'), '/ltco-design-system/');
  assert.equal(url('/logo/ltco-icon.png'), '/ltco-design-system/logo/ltco-icon.png');
});

test('PAGES lista as 5 páginas na ordem do menu', () => {
  assert.deepEqual(PAGES.map((p) => [p.href, p.label]), [
    ['/', 'Visão geral'], ['/fundamentos/', 'Fundamentos'], ['/componentes/', 'Componentes'],
    ['/dados/', 'Dados e gráficos'], ['/slides/', 'Slides'],
  ]);
});

test('buildToc lê id e data-nav em qualquer ordem, na ordem do documento', () => {
  assert.deepEqual(buildToc('<section data-nav="Beta" id="b"></section><section class="x" id="a" data-nav="Alfa">'),
    [{ id: 'b', label: 'Beta' }, { id: 'a', label: 'Alfa' }]);
  assert.deepEqual(buildToc('<section id="sem-rotulo">'), []);
});

test('lucideSvg gera o SVG do Lucide com traço 1.5 e aria-hidden', () => {
  assert.match(lucideSvg('check', 'size-4 text-fg'), /<svg class="lucide lucide-check size-4 text-fg"[^>]*stroke-width="1\.5"[^>]*aria-hidden="true"[^>]*>/);
  assert.match(lucideSvg('check'), /<path d="M20 6 9 17l-5-5" \/>/);
  assert.throws(() => lucideSvg('nao-existe'), /ícone Lucide "nao-existe" não encontrado/);
});

test('exampleCode mostra os caminhos sem o prefixo do site (é o que o projeto consumidor copia)', () => {
  assert.equal(exampleCode(`<img src="${url('/logo/ltco-symbol.svg')}" alt="LTCO">`), '<img src="/logo/ltco-symbol.svg" alt="LTCO">');
});

test('exampleCode tira a indentação comum e resume os ícones', () => {
  const html = `\n      <button class="btn" disabled>Salvar</button>\n      ${lucideSvg('check', 'size-4')}\n    `;
  assert.equal(exampleCode(html), '<button class="btn" disabled>Salvar</button>\n<svg class="size-4" aria-hidden="true"><!-- Lucide: check --></svg>');
});
