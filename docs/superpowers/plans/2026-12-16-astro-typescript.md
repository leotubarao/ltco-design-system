# Migração para Astro + TypeScript — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mover todo o código do LTCO Design System para `src/` em TypeScript e trocar o gerador próprio do site por Astro, sem mudar o pacote `dist/` nem o conteúdo, o visual e o comportamento das 5 páginas.

**Architecture:**
- O build dos tokens (`src/tokens/`) continua gerando `dist/` a partir do `DESIGN.md` e roda direto no Node 24, sem compilar, graças ao *type stripping*.
- O site é um projeto Astro em `src/` (layout, componentes, páginas, módulos de navegador) que consome `dist/`, gera `site/` (ignorado pelo git) e é publicado pelo CI.
- A v1 vira referência congelada em `tests/fixtures/v1/`. Testes de texto e de `dist/` provam a paridade.

**Tech Stack:**
- Node 24 e TypeScript 6;
- Astro 7, Tailwind 4.3 via `@tailwindcss/vite` e `lucide-static`;
- `node:test`, Playwright e `@axe-core/playwright`;
- `@google/design.md` 0.4.0.

**Spec:** `docs/superpowers/specs/2026-12-16-astro-typescript-design.md`

## Global Constraints

- **Node:** 24 (a máquina tem 24.13.0; o Astro pede ≥ 22.23.4).
- **npm:** o `min-release-age = 7` bloqueia versões com menos de 7 dias, então vale a mais nova que instalar.
- **TypeScript 6.x:** o `@astrojs/check` aceita `^5 || ^6`, então o TS 7 está fora.
- **Só sintaxe apagável:** nada de `enum`, `namespace` ou *parameter properties*; imports levam a extensão `.ts`.
- **`tsconfig.json`:**
  - estende `astro/tsconfigs/strict` (a partir da Task 2) com `erasableSyntaxOnly`, `allowImportingTsExtensions`, `verbatimModuleSyntax` e `noEmit`;
  - `include` cobre `src`, `tests`, `astro.config.ts` e `.astro/types.d.ts`;
  - `exclude` cobre `site`, `dist` e `tests/.tmp`.
- **`astro.config.ts`:**
  - `outDir: 'site'`;
  - **`compressHTML: false`** (o padrão do Astro 7 é `'jsx'`, que apaga espaços entre elementos e quebra o texto e o código dos exemplos);
  - `build.format: 'directory'`;
  - sem `base`; `site` fica comentado até o domínio existir;
  - `vite.plugins: [tailwindcss()]`.
- **Contrato do `dist/`:** os mesmos arquivos e conteúdo da v1, com duas exceções: o caminho do gerador nos comentários e o `theme-init.js` compilado de TS. `dist/` continua versionado.
- **Fontes:** só IBM Plex Sans e IBM Plex Mono.
- **Ícones:** Lucide via `lucide-static`, traço 1.5, `aria-hidden="true"`.
- **Textos:** em pt-BR.
- **Git:** commits **sem** `Co-Authored-By`, na branch `feature/astro-typescript` (Git flow). Sem push.
- **Lint:** a saída de `npm run lint` é deformada por um filtro do terminal; verifique com `node src/tokens/lint.ts`.

## Review Focus

1. **Chaves literais e espaços entre elementos inline:** o Astro lê `{…}` como expressão, e o padrão JSX apagaria espaços. Uma página portada perde texto em silêncio. → Teste "mesmo texto e sumário da v1" em cada task de página (2–5).
2. **Tema piscando no carregamento:** se o `theme-init` não for o primeiro script do `<head>`, antes de qualquer CSS, o tema pisca. → Teste de layout na Task 2.
3. **Projeto consumidor que importa `dist/ltco.css` de outra pasta**, depois do porte do build: as fontes, `bg-surface`, `type-*` e `dark:` têm de continuar funcionando. → RF2 portado e paridade do `dist/` (Task 1).
4. **Download de `/ltco/fonts.css`** com `url()` apontando para fonte que não foi publicada. → Teste do endpoint `/ltco/` (Task 2).
5. **Interação que deixa de funcionar no porte para módulos** sem erro no console (tab que não muda, gráfico sem tooltip). → Checagens de interação do `test:ui` por página (Tasks 2–5).

## Regras de conversão de página (Tasks 2–5)

Cada `site-src/pages/<nome>.html` vira `src/pages/<nome>.astro`:

- `<!-- title: X -->` vira o layout: `<Docs title="X">…</Docs>`.
- `<example preview="classes">…</example>` vira `<Example preview="classes">…</Example>`.
- `{{icon:nome classes}}` vira `<Icon name="nome" class="classes" />`.
- **Links:**
  - `index.html` → `/`;
  - `<nome>.html` → `/<nome>/`;
  - `assets/logo/` → `/logo/`;
  - `assets/ltco/` → `/ltco/`.
- **Chaves literais** em texto ou código viram `{'{'}` e `{'}'}`.
- `<section id="…" data-nav="…">` fica como está. O sumário sai dessas tags.
- **Scripts:** o comportamento de navegador que a página usa entra por `<script>import { initX } from '../scripts/x.ts'; initX();</script>`. O Astro empacota o módulo e roda depois do parse; não é preciso `DOMContentLoaded`.
- Ao terminar, apague o `site-src/pages/<nome>.html` correspondente.

---

### Task 1: Build dos tokens em TypeScript e referência da v1

**Files:**
- **Create:**
  - `tests/fixtures/v1/pages/{index,fundamentos,componentes,dados,slides}.html` (cópia de `site/`);
  - `tests/fixtures/v1/dist/{tokens.json,theme.css,modes.css,base.css,fonts.css,ltco.css}` (cópia de `dist/`);
  - `tsconfig.json`, `src/tokens/types.ts`, `src/types/ltco-theme.d.ts`, `tests/dist-parity.test.ts`.
- **Move + convert (`git mv`, depois tipar):**
  - `scripts/lib/*.mjs` → `src/tokens/lib/*.ts`;
  - `scripts/build.mjs` → `src/tokens/build.ts`;
  - `scripts/lint.mjs` → `src/tokens/lint.ts`;
  - `scripts/palette.mjs` → `src/tokens/palette.ts`;
  - `scripts/check-contrast.mjs` → `src/tokens/contrast.ts`;
  - `src/base.css` → `src/styles/base.css`;
  - `src/theme-init.js` → `src/theme-init.ts`;
  - `tests/{build,color,contrast,design-colors,design-components,design-file,design-foundations,theme-init}.test.mjs` → `.test.ts`.
- **Modify:** `package.json`, `scripts/build-site.mjs` (só caminhos, se algum mudar), `dist/` (regerado).

**Interfaces:**
- **Consumes:** nada novo.
- **Produces:**
  - `src/tokens/types.ts`:
    - `TypeToken` = `{ fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, fontFeature? }`;
    - `DesignTokens` = `{ colors: Record<string,string>; typography: Record<string,TypeToken>; spacing; rounded; components; duration: Record<string,string>; easing: Record<string,string>; elevation: Record<string,string> }`.
  - Exports das libs: mesmos nomes e assinaturas da v1, agora tipados (`readDesign`, `runLint`, `exportFormat`, `contrastRatio`, `toHex`, `RAMP_SPECS`, `THEMES`, `ROLES`, `CHART_ROLES`, `SHADOW_ROLES`, `REQUIRED_PAIRS`, `missingRoles`, `checkContrast`, `formatFailure`, `filterOfficialTheme`, `buildThemeAdditions`, `augmentDtcg`, `buildModes`, `buildTypeUtilities`).
  - `src/tokens/build.ts`:
    - `build({ designPath?, outDir? }): Promise<{ files: string[] }>`;
    - `FONT_FILES`;
    - `compileThemeInit(source: string): string`, que devolve script clássico, via `ts.transpileModule`.
  - `src/types/ltco-theme.d.ts`: `interface LtcoTheme { get(): 'auto'|'light'|'dark'; set(mode: string): void; resolved(): 'light'|'dark' }` e `interface Window { ltcoTheme?: LtcoTheme }`.
  - `package.json` scripts:
    - `test`: `node --test "tests/**/*.test.mjs" "tests/**/*.test.ts"`;
    - `lint`: `node src/tokens/lint.ts`;
    - `palette`: `node src/tokens/palette.ts`;
    - `contrast`: `node src/tokens/contrast.ts`;
    - `tokens`: `node src/tokens/build.ts`;
    - `build`: `npm run tokens && node scripts/build-site.mjs`;
    - `check`: `tsc --noEmit`.
  - `tsconfig.json` desta task: independente do Astro, `strict`, com as flags das Global Constraints, cobrindo `src/tokens`, `src/theme-init.ts`, `src/types` e `tests`. A Task 2 passa a estender `astro/tsconfigs/strict`.
    - `test:ui` e `dev` sem mudança nesta task.

- [ ] **Step 1: Congelar a v1.**
  1. Rode `node scripts/snap.mjs`, depois `mkdir -p .snaps/v1 && cp .snaps/*.png .snaps/v1/`.
  2. Copie `site/*.html` para `tests/fixtures/v1/pages/` e os 6 arquivos de texto do `dist/` para `tests/fixtures/v1/dist/`.
  3. Rode `npm i -D typescript@^6 @types/node`.

  Expected: `✔ test:ui — 5 página(s)…` e 10 PNG em `.snaps/v1/`.

- [ ] **Step 2: Escrever os testes que devem falhar.**
  - Em `tests/dist-parity.test.ts`, um `before()` roda `build({ outDir: 'tests/.tmp/dist-parity' })`, e depois:

```ts
test('dist gerado em TS é igual ao da v1, fora o caminho do gerador', () => {
  for (const f of ['tokens.json', 'theme.css', 'modes.css', 'base.css', 'fonts.css', 'ltco.css']) {
    const v1 = readFileSync(`tests/fixtures/v1/dist/${f}`, 'utf8').replaceAll('scripts/build.mjs', 'src/tokens/build.ts');
    assert.equal(readFileSync(`tests/.tmp/dist-parity/${f}`, 'utf8'), v1, f);
  }
  assert.deepEqual(readdirSync('tests/.tmp/dist-parity/fonts').sort(), FONT_FILES.map((f) => f.file).sort());
});
test('theme-init compilado é script clássico e é o que vai para o dist', () => {
  const js = compileThemeInit(readFileSync('src/theme-init.ts', 'utf8'));
  assert.doesNotMatch(js, /^\s*(import|export)\b/m);
  assert.doesNotThrow(() => new vm.Script(js));
  assert.equal(readFileSync('tests/.tmp/dist-parity/theme-init.js', 'utf8'), js);
});
```

  - Se aparecer outro caminho antigo num comentário (ex.: `src/base.css`), acrescente o par na substituição. Só caminhos, nada além.
  - Os outros testes são portados com as **mesmas asserções**. Mudam só os imports (`../src/tokens/lib/x.ts`) e os comandos de CLI (`node src/tokens/contrast.ts`, `node src/tokens/palette.ts`).
  - Os testes do `theme-init` passam a carregar `compileThemeInit(readFileSync('src/theme-init.ts', 'utf8'))` no `vm`.

- [ ] **Step 3: Rodar e ver falhar.** `npm test`. Expected: falham por módulo inexistente (`src/tokens/...`).

- [ ] **Step 4: Portar.**
  - Faça `git mv` e tipagem de cada arquivo. O corpo continua o da v1.
  - `build.ts`:
    - lê `src/styles/base.css`;
    - grava `theme-init.js` com `compileThemeInit` em vez de copiar;
    - o texto dos comentários gerados passa a citar `src/tokens/build.ts`.
  - O `theme-init.ts` continua um IIFE sem `import`/`export`. Os tipos de `Window` vêm de `src/types/ltco-theme.d.ts`.
  - Rode `npm run tokens` para regerar `dist/`.

- [ ] **Step 5: Rodar e ver passar.**
  - `npm test && npm run check && node src/tokens/lint.ts && npm run build && node scripts/snap.mjs`.
  - Expected: todos os testes passam; `check` sem erros; lint com `0 erro(s)`; `test:ui — 5 página(s)`.
  - `git diff --stat dist/` só mostra os comentários de caminho e o `theme-init.js`.

- [ ] **Step 6: Commit.** `git add -A && git commit -m "refactor: build dos tokens em TypeScript em src/tokens"`

---

### Task 2: Astro: esqueleto, layout, componentes base e página inicial

**Files:**
- **Create:**
  - `astro.config.ts`, `src/layouts/Docs.astro`, `src/components/{Example,Icon}.astro`;
  - `src/lib/{nav,toc,example-code,icons}.ts`, `src/pages/index.astro`, `src/pages/ltco/[...path].ts`;
  - `src/scripts/{theme-toggle,copy,scroll-spy}.ts`;
  - `tests/site-lib.test.ts`, `tests/site.test.ts`, `tests/helpers/site.ts`;
  - `tests/ui/{serve,snap,sections,checks}.ts`.
- **Move:**
  - `assets/logo/` → `public/logo/`;
  - `src/site.css` → `src/styles/site.css` (o `@import` vira `../../dist/ltco.css`, `@source` cobre `src/`, e `@source not` exclui `docs/` e `tests/`).
- **Delete:**
  - `scripts/build-site.mjs`, `scripts/snap.mjs`;
  - `site-src/layout.html`, `site-src/pages/index.html`;
  - `site/` inteiro (`git rm -r`);
  - `tests/build-site.test.mjs`, `tests/fixtures/site-src/`, `tests/ui/sections.mjs`.
- **Modify:**
  - `package.json`: deps `astro`, `@tailwindcss/vite`, `@astrojs/check`;
  - `tsconfig.json`: passa a estender `astro/tsconfigs/strict`;
  - `.gitignore`: `site/` e `.astro/`.

**Interfaces:**
- **Consumes:** `dist/*` (Task 1) e `DESIGN.md`.
- **Produces:**
  - `src/lib/nav.ts`: `PAGES: readonly { href: string; label: string }[]` com as 5 da v1, na ordem: `/` "Visão geral", `/fundamentos/` "Fundamentos", `/componentes/` "Componentes", `/dados/` "Dados e gráficos", `/slides/` "Slides".
  - `src/lib/toc.ts`: `buildToc(html: string): { id: string; label: string }[]`. Lê as tags `<section>` com `id` e `data-nav`, em qualquer ordem de atributos, na ordem do documento.
  - `src/lib/icons.ts`: `lucideSvg(name: string, classes?: string): string`.
    - Mesma marcação do `renderIcons` da v1: `class="lucide lucide-<nome> <classes>"`, `stroke-width="1.5"`, `aria-hidden="true"`, conteúdo do `lucide-static` sem quebras.
    - Lança `ícone Lucide "<nome>" não encontrado`.
  - `src/lib/example-code.ts`: `exampleCode(html: string): string`.
    - Remove as linhas vazias das pontas e a indentação comum.
    - Troca cada `<svg class="lucide lucide-<nome> <classes>" …>…</svg>` por `<svg class="<classes>" aria-hidden="true"><!-- Lucide: <nome> --></svg>`.
    - Devolve o HTML sem escapar.
  - `Icon.astro` (`name`, `class?`): renderiza `lucideSvg` com `set:html`.
  - `Example.astro` (`preview?`):
    - faz `Astro.slots.render('default')` uma vez e produz a marcação da v1: `<div class="example"><div class="example-preview {preview}">HTML</div><pre class="code example-code" tabindex="0"><code>{exampleCode(HTML) + '\n'}</code></pre></div>`;
    - a interpolação do Astro escapa o código.
  - `Docs.astro` (`title`): mesma marcação da v1 (`site-src/layout.html`), com estas diferenças:
    1. primeiro filho do `<head>`, depois de `meta charset`/`viewport`: `<script is:inline set:html={themeInit}>`, com `themeInit` vindo de `dist/theme-init.js?raw`;
    2. `import` de `dist/fonts.css` e `src/styles/site.css` no frontmatter;
    3. favicon `/logo/ltco-icon.png`; wordmark `/logo/ltco-wordmark.svg`; logo → `/`; rodapé → `/ltco/DESIGN.md`;
    4. menu a partir de `PAGES`, com `aria-current="page"` quando `Astro.url.pathname === href`;
    5. sumário: `await Astro.slots.render('default')` → `buildToc` → `<ol class="toc"><li><a class="toc-link" href="#id">label</a></li>…</ol>`, e o conteúdo é inserido com `set:html`;
    6. `<script>` que importa e chama `initThemeToggle`, `initCopy` e `initScrollSpy`.
  - `src/pages/ltco/[...path].ts`: `getStaticPaths` lista recursivamente os arquivos de `dist/` e mais `DESIGN.md`; `GET` responde com os bytes do arquivo.
  - `src/scripts/theme-toggle.ts`: `initThemeToggle()`. Os módulos `copy.ts` e `scroll-spy.ts` exportam `initCopy()` e `initScrollSpy()`, com o corpo portado do `src/site.js`.
  - `tests/helpers/site.ts`:
    - `builtSite(): Promise<string>`: grava `tests/.tmp/site/pagina-velha.html` e depois faz o `build()` programático do Astro com `outDir: 'tests/.tmp/site'` e `logLevel: 'error'`, memoizado;
    - `page(route: string): string`: HTML gerado de uma rota;
    - `v1Page(name: string): string`;
    - `mainHtml(html: string): string`: conteúdo de `<main id="conteudo">`;
    - `mainText(html: string): string`: remove comentários, `<script>`, `<style>`, `<svg>` e `<pre class="code example-code">`, tira as tags, decodifica `&lt; &gt; &amp; &quot; &#39; &nbsp; &#N; &#xN;` e colapsa espaços;
    - `internalRefs(html): string[]`: `href`/`src` que começam com `/` ou `#`;
    - `V1_ROUTES = PAGES.map((p) => p.href)`.
  - `tests/ui/serve.ts`: `serve(dir: string): Promise<{ url: string; close(): Promise<void> }>`. Servidor estático com `node:http` na porta 0; `/x/` → `x/index.html`; tipos para html, css, js, svg, png, woff2, json e md.
  - `tests/ui/sections.ts`: `PAGE_SECTIONS: Record<string, string[]>`, começando com `{ '/': ['visao-geral', 'como-usar'] }`.
  - `tests/ui/checks.ts`: `CHECKS: Record<string, (page: Page) => Promise<string[]>>`, que devolve problemas e roda só em light.
  - `tests/ui/snap.ts`: porta do `snap.mjs` da v1 via HTTP sobre `site/`.
    - Para cada rota e modo: seções, console, axe `wcag2a`/`wcag2aa` excluindo só `[data-contrast-demo]`, `CHECKS`, captura em `.snaps/<nome>-<modo>.png`.
    - O nome é `index` para `/` e o segmento da rota nas demais.
    - Sem `site/` gerado, termina com `rode npm run build antes`.
  - `package.json` scripts:
    - `test`: `node --test "tests/**/*.test.ts"`;
    - `build`: `npm run tokens && astro build`;
    - `dev`: `astro dev`;
    - `preview`: `astro preview`;
    - `check`: `astro check`;
    - `test:ui`: `node tests/ui/snap.ts`.

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - `tests/site-lib.test.ts`:

```ts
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
test('exampleCode tira a indentação comum e resume os ícones', () => {
  const html = `\n      <button class="btn" disabled>Salvar</button>\n      ${lucideSvg('check', 'size-4')}\n    `;
  assert.equal(exampleCode(html), '<button class="btn" disabled>Salvar</button>\n<svg class="size-4" aria-hidden="true"><!-- Lucide: check --></svg>');
});
```

  - `tests/site.test.ts`:

```ts
test('página inicial: mesmo texto e mesmo sumário da v1', async () => {
  await builtSite();
  assert.equal(mainText(page('/')), mainText(v1Page('index')));
  assert.deepEqual(buildToc(mainHtml(page('/'))), buildToc(mainHtml(v1Page('index'))));
});
test('layout: theme-init inline antes de qualquer CSS e menu marcando só a página atual', async () => {
  await builtSite();
  const head = page('/').slice(0, page('/').indexOf('</head>'));
  const init = head.indexOf('ltcoTheme');
  assert.ok(init > 0 && init < head.search(/<link[^>]+rel="stylesheet"/));
  assert.match(page('/'), /<a class="nav-link" href="\/" aria-current="page">Visão geral<\/a>/);
  assert.equal(page('/').match(/aria-current="page"/g)?.length, 1);
});
test('links e recursos internos resolvem; rota ausente só se for da v1 ainda não migrada', async () => {
  // para cada página gerada e cada internalRefs: '#id' existe na página; '/rota/#id' existe na rota;
  // arquivo (/logo/…, /ltco/…, /_astro/…) existe em tests/.tmp/site; rota ausente => V1_ROUTES.includes(rota)
});
test('build do site não deixa arquivo antigo para trás', async () => {
  await builtSite();
  assert.ok(!existsSync('tests/.tmp/site/pagina-velha.html'));
});
test('/ltco/ entrega o pacote igual ao dist, as fontes do fonts.css e o DESIGN.md', async () => {
  // bytes de /ltco/{ltco.css,theme.css,modes.css,base.css,fonts.css,tokens.json,theme-init.js} === dist/*;
  // /ltco/DESIGN.md === DESIGN.md; todo url("./fonts/x.woff2") de fonts.css existe em /ltco/fonts/
});
```

  - `tests/ui/checks.ts` para `/`: clicar `[data-theme-set="dark"]` deixa `localStorage['ltco-theme'] === 'dark'` e `<html>` com a classe `dark`.

- [ ] **Step 2: Rodar e ver falhar.** `npm test`. Expected: falham por `src/lib/*` e por `astro` inexistentes.

- [ ] **Step 3: Implementar.**
  1. `npm i -D astro @tailwindcss/vite @astrojs/check`.
  2. Escreva `astro.config.ts`, conforme as Global Constraints.
  3. Escreva as libs, os componentes, o layout e o endpoint.
  4. Converta `site-src/pages/index.html` seguindo as Regras de conversão.
  5. Porte os três módulos e o harness de UI.
  6. Faça as moves e deletes da lista.

- [ ] **Step 4: Rodar e ver passar.**
  - `npm test && npm run check && npm run build && npm run test:ui`.
  - Expected: testes passam; `astro check` com `0 errors`; build gera `site/index.html`; `✔ test:ui — 1 página(s) em light e dark sem problemas`.
  - Abra `.snaps/index-light.png` e `.snaps/index-dark.png` e compare com `.snaps/v1/index-*.png`. Diferença visual além de rolagem é falha.

- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: site em Astro com layout, componentes base e página inicial"`

---

### Task 3: Página de fundamentos

**Files:**
- **Create:**
  - `src/pages/fundamentos.astro`;
  - `src/scripts/lib/color.ts`, `src/scripts/foundations.ts`, `src/scripts/motion.ts`;
  - `tests/browser-color.test.ts`.
- **Modify:** `tests/site.test.ts`, `tests/ui/{sections,checks}.ts`.
- **Delete:** `site-src/pages/fundamentos.html`.

**Interfaces:**
- **Consumes:**
  - `Docs`, `Example`, `Icon`;
  - `buildToc`, `mainText`, `CHECKS`.
- **Produces:**
  - `src/scripts/lib/color.ts`, sem DOM exceto `resolveColor`:
    - `parseRgb(v: string): [number, number, number]`;
    - `toHex(rgb): string`;
    - `contrast(a, b): number`;
    - `resolveColor(css: string, scope?: Element): [number, number, number]`.
  - `foundations.ts`: `initRamps()`, `initRoles()`, `initPairs()`, `initTypeMeta()`, que reaplica em `document.fonts.ready`.
  - `motion.ts`: `initReplay()`, que inclui `typeOn` e respeita `prefers-reduced-motion`.
  - Todos com o corpo da v1.

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - `tests/browser-color.test.ts`:
    - `parseRgb('rgb(32, 32, 39)')` → `[32, 32, 39]`;
    - `toHex([32, 32, 39])` → `'#202027'`;
    - `contrast([255,255,255],[0,0,0]).toFixed(2)` → `'21.00'`.
  - `tests/site.test.ts`: `test('fundamentos: mesmo texto e mesmo sumário da v1', …)`, no mesmo formato da Task 2, com `/fundamentos/` × `v1Page('fundamentos')`.
  - `PAGE_SECTIONS['/fundamentos/'] = ['cores','combinacoes','tipografia','espacamento','formas','elevacao','movimento','grid','logo']`.
  - `CHECKS['/fundamentos/']`, portado do RF5 da v1 e acrescido das checagens de interação:
    - `[data-test="nested-fg"]` com `color` = `rgb(32, 32, 39)`;
    - `--color-fg` computado = `#202027`;
    - foco em `[data-test="nested-focus"]` com `outlineColor` = `rgb(252, 232, 3)`;
    - todo `[data-ramp]` com ≥ 11 `.swatch-chip`;
    - todo `[data-ratio]` casa `/^\d+\.\d{2}:1$/`;
    - todo `[data-type-meta]` não vazio;
    - cada `[data-roles]` com tantos `li` quantos papéis listados no atributo.
  - Atenção: o RF5 roda em light e dark, como na v1, não só em light.

- [ ] **Step 2: Rodar e ver falhar.** `npm test`. Expected: falham por `src/scripts/lib/color.ts` e pela rota `/fundamentos/` inexistentes.

- [ ] **Step 3: Implementar.**
  - Converta a página seguindo as Regras.
  - Porte os módulos a partir de `src/site.js`.
  - O `<script>` da página chama `initRamps`, `initRoles`, `initPairs`, `initTypeMeta` e `initReplay`.

- [ ] **Step 4: Rodar e ver passar.**
  - `npm test && npm run check && npm run build && npm run test:ui`.
  - Expected: tudo verde; `test:ui — 2 página(s)`.
  - Compare as capturas `fundamentos-*` com `.snaps/v1/`.

- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: página de fundamentos em Astro"`

---

### Task 4: Página de componentes

**Files:**
- **Create:** `src/pages/componentes.astro`, `src/scripts/controls.ts`.
- **Modify:** `tests/site.test.ts`, `tests/ui/{sections,checks}.ts`.
- **Delete:** `site-src/pages/componentes.html`.

**Interfaces:**
- **Consumes:** `Docs`, `Example`, `Icon`, `exampleCode`.
- **Produces:** `controls.ts` com `initSwitches()`, `initToasts()`, `initTabs()`, `initDialogs()` e `initMenus()`, todos com o corpo da v1.

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - `tests/site.test.ts`:
    - `test('componentes: mesmo texto, mesmo sumário e mesmos exemplos da v1', …)`: texto e sumário como antes;
    - o número de `class="example"` é igual ao da v1;
    - todo `<pre class="code example-code">` não está vazio;
    - nenhum `{{` sobra na página.
  - `PAGE_SECTIONS['/componentes/'] = ['botoes','formularios','feedback','estrutura','navegacao','tabela','sobreposicoes']`.
  - `CHECKS['/componentes/']`, com o que foi conferido à mão na v1:
    - **Toast:** clicar `[data-toast]` põe 1 filho em `#toast-region`; clicar o `[data-toast-close]` dele zera.
    - **Switch:** clicar o primeiro `[role="switch"]` inverte `aria-checked`.
    - **Abas:** foco em `#tab-resumo` e `End` deixam `#tab-arquivos` com `aria-selected="true"` e com foco.
    - **Diálogo:** clicar `[data-dialog-open="dlg-excluir"]` abre `#dlg-excluir`, e o axe roda com ele aberto, sem violações. `Escape` fecha e devolve o foco ao botão.
    - **Menu:** clicar `[data-menu] [aria-haspopup="menu"]` deixa `aria-expanded="true"` e o foco no item "Renomear". `ArrowDown` → "Duplicar". `Escape` → `aria-expanded="false"`, com foco no gatilho.
    - **Tooltip:** foco no elemento com `aria-describedby="tip-prazo"` deixa `#tip-prazo` com `opacity` = `1`.

- [ ] **Step 2: Rodar e ver falhar.** `npm test`. Expected: falha porque a rota `/componentes/` não existe.

- [ ] **Step 3: Implementar.**
  - Converta a página: são 27 exemplos e 33 ícones.
  - Porte `controls.ts`.
  - O `#toast-region` e os `<template>` ficam como na v1.

- [ ] **Step 4: Rodar e ver passar.**
  - `npm test && npm run check && npm run build && npm run test:ui`.
  - Expected: tudo verde; `test:ui — 3 página(s)`.
  - Compare as capturas com a v1.

- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: página de componentes em Astro"`

---

### Task 5: Páginas de dados e slides

**Files:**
- **Create:**
  - `src/pages/{dados,slides}.astro`;
  - `src/components/Chart.astro`, `src/data/charts.ts`;
  - `src/scripts/lib/chart-scale.ts`, `src/scripts/charts.ts`, `src/scripts/slides.ts`;
  - `tests/chart-scale.test.ts`.
- **Modify:** `tests/site.test.ts`, `tests/ui/{sections,checks}.ts`.
- **Delete:** `site-src/` (o que sobrou) e `src/site.js`.

**Interfaces:**
- **Consumes:** `Docs`, `Example`, `Icon`, `src/scripts/lib/color.ts`.
- **Produces:**
  - `src/scripts/lib/chart-scale.ts`, sem DOM:
    - `type ChartData = { labels: string[]; series: { name: string; values: number[] }[] }`;
    - `niceScale(max: number)`, com a mesma saída da v1;
    - os formatadores pt-BR da v1.
  - `src/data/charts.ts`: `visitas: ChartData` e `horas: ChartData`, com os valores exatos dos JSON da v1.
  - `Chart.astro` (`kind: 'line'|'bar'`, `data: ChartData`, `label: string`):
    - renderiza `<div class="mt-stack-sm" data-chart={kind} data-label={label}>` com um `<script type="application/json">` filho, contendo `JSON.stringify(data)`;
    - `charts.ts` lê os dados desse filho, e não mais por `data-source`.
  - `charts.ts`: `initCharts()` e `initSparklines()`.
  - `slides.ts`: `initSlides()` (escala e botão de grid).

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - `tests/chart-scale.test.ts`: o máximo de `niceScale(26300)` é `30000`; ele é o eixo "0–30 mil" da v1.
  - `tests/site.test.ts`:
    - `dados` e `slides`: mesmo texto e mesmo sumário da v1;
    - `test('todas as rotas da v1 existem no site', …)`: para cada `V1_ROUTES`, existe o `index.html` gerado.
  - `PAGE_SECTIONS['/dados/'] = ['dados','paleta-dados']`, `PAGE_SECTIONS['/slides/'] = ['slides']`.
  - `CHECKS['/dados/']`:
    - **Linha:** foco no primeiro `.chart-plot`, `Home` e 6× `ArrowRight` deixam o `.chart-tooltip` visível, contendo `jul`, `17.600`, `14.100` e `5.200`.
    - **Tabela:** a `.chart-table` do gráfico de linha tem 12 linhas no `tbody`.
    - **Colunas:** no segundo `.chart-plot`, `Home` e `ArrowRight` deixam o tooltip com `Sistemas`, `820` e `610`.
    - **Redimensionamento:** com o viewport em 900 px, a largura do SVG do gráfico de linha muda.
  - `CHECKS['/slides/']`:
    - o `transform` do primeiro `.slide` é `scale(s)`, com `|s − clientWidth/1920| < 0.001`;
    - clicar `[data-grid-toggle]` deixa `aria-pressed="true"` e `[data-slides]` com a classe `show-grid`.

- [ ] **Step 2: Rodar e ver falhar.** `npm test`. Expected: falham por `chart-scale.ts` e pelas rotas inexistentes.

- [ ] **Step 3: Implementar.**
  - Converta as duas páginas. Os JSON da v1 vão para `src/data/charts.ts`.
  - O snippet de código com `{ length: 8 }` usa as chaves escapadas.
  - Porte os módulos e apague `src/site.js` e `site-src/`.

- [ ] **Step 4: Rodar e ver passar.**
  - `npm test && npm run check && npm run build && npm run test:ui`.
  - Expected: tudo verde; `test:ui — 5 página(s)`.
  - Compare as capturas `dados-*` e `slides-*` com a v1.

- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: páginas de dados e slides em Astro"`

---

### Task 6: Publicação, README e verificação final

**Files:**
- **Modify:** `.github/workflows/pages.yml`, `README.md`.
- **Move + convert:** `tests/pages-workflow.test.mjs` → `tests/pages-workflow.test.ts` (é o último `.mjs` em `tests/`).

**Interfaces:**
- **Consumes:** `npm run build`, que gera `site/`.
- **Produces:** workflow com:
  - gatilhos: `push` em `master` e `workflow_dispatch`;
  - `permissions` = `{ contents: read, pages: write, id-token: write }`;
  - `concurrency: pages`;
  - **job `build`:**
    - `actions/checkout`;
    - `actions/setup-node` com `node-version: 24` e `cache: npm`;
    - `run: npm ci`;
    - `run: npm run build`;
    - `actions/configure-pages`;
    - `actions/upload-pages-artifact` com `path: site`;
  - **job `deploy`:** `needs: build`, `environment: github-pages`, `actions/deploy-pages`;
  - use a major mais recente de cada action na hora (a doc do Astro já mostra `checkout@v7` e `deploy-pages@v5`).

- [ ] **Step 1: Escrever o teste que deve falhar.** `tests/pages-workflow.test.ts` (o arquivo `.mjs` é removido):

```ts
test('workflow gera o site com Astro e publica site/ a cada push em master', () => {
  const wf = parse(readFileSync('.github/workflows/pages.yml', 'utf8'));
  assert.deepEqual(wf.on.push.branches, ['master']);
  assert.ok('workflow_dispatch' in wf.on);
  assert.deepEqual(wf.permissions, { contents: 'read', pages: 'write', 'id-token': 'write' });
  const steps = Object.values(wf.jobs).flatMap((j: any) => j.steps ?? []);
  const runs = steps.map((s: any) => s.run ?? '').join('\n');
  assert.match(runs, /npm ci/); assert.match(runs, /npm run build/);
  assert.equal(String(steps.find((s: any) => s.uses?.startsWith('actions/setup-node@'))?.with?.['node-version']), '24');
  assert.equal(steps.find((s: any) => s.uses?.startsWith('actions/upload-pages-artifact@'))?.with?.path, 'site');
  assert.ok(steps.some((s: any) => s.uses?.startsWith('actions/deploy-pages@')));
});
```

- [ ] **Step 2: Rodar e ver falhar.** `npm test`. Expected: falha, porque o workflow ainda não roda `npm run build`.

- [ ] **Step 3: Implementar.** Reescreva o workflow e o `README.md` em pt-BR:
  - o que é, e que o `DESIGN.md` é a fonte única;
  - a estrutura (a árvore da spec, seção 6.1);
  - como consumir `dist/`: sem mudança em relação à v1, incluindo a dependência git;
  - a tabela de scripts (spec, seção 6.5);
  - o fluxo de mudança: `DESIGN.md` → `npm run tokens` → `npm test` → `npm run build` → `npm run test:ui`;
  - publicação:
    - Settings → Pages → Source "GitHub Actions";
    - Custom domain;
    - DNS: `CNAME` do subdomínio para `leotubarao.github.io`, ou `A`/`AAAA` para domínio raiz;
    - sem arquivo `CNAME` no repositório;
    - repositório privado exige plano pago;
    - descomentar `site` no `astro.config.ts`;
  - Git flow.

- [ ] **Step 4: Verificação completa.**
  1. `node src/tokens/lint.ts && npm run check && npm test && npm run build && npm run test:ui`.
     Expected: lint `0 erro(s)`, `0 errors`, testes passam, `test:ui — 5 página(s)`.
  2. `grep -rnE "scripts/|site-src|site\.js|build-site|snap\.mjs|\.mjs\b" --exclude-dir={node_modules,.git,docs,site,dist,.astro} --exclude-dir=v1 .`
     Expected: nenhuma ocorrência.
  3. `git status` mostra só o esperado.
  4. A raiz (`ls`) tem: `DESIGN.md`, `README.md`, `astro.config.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `src/`, `public/`, `tests/`, `dist/`, `docs/` e `node_modules/`.
  5. Revise as 10 capturas contra `.snaps/v1/`.

- [ ] **Step 5: Commit.** `git add -A && git commit -m "docs: publicação com Astro no GitHub Pages e README"`
