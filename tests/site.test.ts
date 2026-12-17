import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { buildToc } from '../src/lib/toc.ts';
import { horas, visitas } from '../src/data/charts.ts';
import { BASE } from '../src/lib/site.ts';
import { builtSite, exampleCodes, internalRefs, v1Paths, mainHtml, mainText, page, routeFile, SITE_OUT, v1Page, V1_ROUTES } from './helpers/site.ts';

/** Rotas geradas: cada index.html vira `/`, `/x/`… */
function generatedRoutes(): string[] {
  const routes: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'index.html') {
        const rel = relative(SITE_OUT, dir);
        routes.push(rel ? `/${rel}/` : '/');
      }
    }
  };
  walk(SITE_OUT);
  return routes;
}

test('página inicial: mesmo texto e mesmo sumário da v1', async () => {
  await builtSite();
  assert.equal(mainText(page('/')), mainText(v1Page('index')));
  assert.deepEqual(buildToc(mainHtml(page('/'))), buildToc(mainHtml(v1Page('index'))));
});

test('fundamentos: mesmo texto e mesmo sumário da v1', async () => {
  await builtSite();
  assert.equal(mainText(page('/fundamentos/')), mainText(v1Page('fundamentos')));
  assert.deepEqual(buildToc(mainHtml(page('/fundamentos/'))), buildToc(mainHtml(v1Page('fundamentos'))));
});

test('componentes: mesmo texto, mesmo sumário e mesmos exemplos da v1', async () => {
  await builtSite();
  const html = page('/componentes/');
  assert.equal(mainText(html), mainText(v1Page('componentes')));
  assert.deepEqual(buildToc(mainHtml(html)), buildToc(mainHtml(v1Page('componentes'))));
  assert.equal(html.match(/class="example"/g)?.length, v1Page('componentes').match(/class="example"/g)?.length);
  for (const code of exampleCodes(html)) assert.ok(code.trim(), 'exemplo com código vazio');
  assert.ok(!html.includes('{{'), 'sobrou marcador {{ na página');
});

test('componentes: o código de cada exemplo é o mesmo da v1', async () => {
  await builtSite();
  const v2 = exampleCodes(page('/componentes/'));
  const v1 = exampleCodes(v1Page('componentes')).map(v1Paths);
  assert.equal(v2.length, v1.length);
  v2.forEach((code, i) => assert.equal(code, v1[i], `exemplo ${i + 1}`));
});

test('dados: mesmo texto e mesmo sumário da v1', async () => {
  await builtSite();
  assert.equal(mainText(page('/dados/')), mainText(v1Page('dados')));
  assert.deepEqual(buildToc(mainHtml(page('/dados/'))), buildToc(mainHtml(v1Page('dados'))));
});

test('dados: séries dos gráficos iguais aos JSON da v1 e embutidas na página', async () => {
  await builtSite();
  const json = (id: string) => JSON.parse(v1Page('dados').match(new RegExp(`<script type="application/json" id="${id}">([\\s\\S]*?)</script>`))![1]);
  assert.deepEqual(visitas, json('dados-visitas'));
  assert.deepEqual(horas, json('dados-horas'));
  const embedded = [...page('/dados/').matchAll(/<script type="application\/json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.deepEqual(embedded, [visitas, horas]);
});

test('slides: mesmo texto e mesmo sumário da v1', async () => {
  await builtSite();
  assert.equal(mainText(page('/slides/')), mainText(v1Page('slides')));
  assert.deepEqual(buildToc(mainHtml(page('/slides/'))), buildToc(mainHtml(v1Page('slides'))));
});

/** Gancho na marcação da página → init que precisa ser chamado no <script> dela (o layout cuida de data-copy e do tema). */
const HOOKS: [RegExp, string][] = [
  [/data-ramp=/, 'initRamps'], [/data-roles=/, 'initRoles'], [/data-pair\b/, 'initPairs'], [/data-type-sample\b/, 'initTypeMeta'],
  [/data-demo\b|data-replay=/, 'initReplay'], [/role="switch"/, 'initSwitches'], [/data-toast=/, 'initToasts'],
  [/role="tablist"/, 'initTabs'], [/data-dialog-open=/, 'initDialogs'], [/data-menu\b/, 'initMenus'],
  [/<Chart\b|data-chart=/, 'initCharts'], [/data-sparkline=/, 'initSparklines'], [/data-slide\b|data-grid-toggle\b/, 'initSlides'],
];

test('cada gancho data-* das páginas tem o init correspondente chamado', () => {
  for (const file of readdirSync('src/pages').filter((f) => f.endsWith('.astro'))) {
    const source = readFileSync(join('src/pages', file), 'utf8');
    for (const [hook, init] of HOOKS) {
      if (hook.test(source)) assert.match(source, new RegExp(`\\b${init}\\(\\);`), `${file}: usa ${hook} mas não chama ${init}()`);
    }
  }
});

test('todas as rotas da v1 existem no site', async () => {
  await builtSite();
  for (const route of V1_ROUTES) assert.ok(existsSync(routeFile(route)), `rota ausente: ${route}`);
});

test('layout: theme-init inline antes de qualquer CSS e menu marcando só a página atual', async () => {
  await builtSite();
  const html = page('/');
  const head = html.slice(0, html.indexOf('</head>'));
  const init = head.indexOf('ltcoTheme');
  const firstCss = head.search(/<link[^>]+rel="stylesheet"|<style\b/);
  assert.ok(init > 0, 'theme-init ausente do <head>');
  assert.ok(firstCss > 0 && init < firstCss, 'theme-init precisa vir antes de qualquer CSS');
  assert.match(html, /<a class="nav-link" href="\/ltco-design-system\/" aria-current="page">Visão geral<\/a>/);
  assert.equal(html.match(/aria-current="page"/g)?.length, 1);
});

test('todo link e recurso interno começa com o caminho do site no GitHub Pages', async () => {
  await builtSite();
  for (const route of generatedRoutes()) {
    const outside = internalRefs(page(route)).filter((ref) => ref.startsWith('/') && !ref.startsWith(`${BASE}/`));
    assert.deepEqual(outside, [], `${route}: links fora de ${BASE}/`);
  }
});

test('links e recursos internos resolvem; rota ausente só se for da v1 ainda não migrada', async () => {
  await builtSite();
  for (const route of generatedRoutes()) {
    const html = page(route);
    for (const ref of internalRefs(html)) {
      const [path, hash] = ref.split('#');
      const target = path === '' ? route : path.replace(BASE, '');
      if (target.endsWith('/')) {
        if (!existsSync(routeFile(target))) {
          assert.ok(V1_ROUTES.includes(target), `${route}: rota inexistente ${ref}`);
          continue;
        }
        if (hash) assert.ok(page(target).includes(`id="${hash}"`), `${route}: âncora inexistente ${ref}`);
      } else {
        assert.ok(existsSync(join(SITE_OUT, decodeURI(target))), `${route}: arquivo inexistente ${ref}`);
      }
    }
  }
});

test('build do site não deixa arquivo antigo para trás', async () => {
  await builtSite();
  assert.ok(!existsSync(join(SITE_OUT, 'pagina-velha.html')));
});

test('/ltco/ entrega o pacote igual ao dist, as fontes do fonts.css e o DESIGN.md', async () => {
  await builtSite();
  for (const f of ['ltco.css', 'theme.css', 'modes.css', 'base.css', 'fonts.css', 'tokens.json', 'theme-init.js']) {
    assert.ok(readFileSync(join(SITE_OUT, 'ltco', f)).equals(readFileSync(join('dist', f))), f);
  }
  assert.ok(readFileSync(join(SITE_OUT, 'ltco/DESIGN.md')).equals(readFileSync('DESIGN.md')), 'DESIGN.md');
  const urls = [...readFileSync(join(SITE_OUT, 'ltco/fonts.css'), 'utf8').matchAll(/url\("\.\/([^"]+)"\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 18);
  for (const u of urls) assert.ok(readFileSync(join(SITE_OUT, 'ltco', u)).equals(readFileSync(join('dist', u))), u);
});
