# LTCO Design System — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Entregar o design system da LTCO, com `DESIGN.md` como fonte única de tokens e regras. Tokens exportados para Tailwind v4 e DTCG, modos light/dark e temas de superfície, e um showcase que documenta tudo nos dois modos.

**Architecture:**
- **Fonte:** o YAML do `DESIGN.md` guarda todos os valores.
- **CLI oficial:** `@google/design.md@0.4.0` faz o lint e exporta o DTCG e a base `@theme`.
- **Scripts Node (ESM):**
  - leem o mesmo YAML e completam o que o CLI não gera: line-height, papéis light/dark/temas, sombras, movimento e utilitários de tipografia;
  - verificam o contraste;
  - escrevem `dist/` de forma atômica.
- **Site:** um site estático multipágina em `site/`, pronto para o GitHub Pages. É montado a partir de `site-src/`, usa o próprio `dist/ltco.css` e é testado com Playwright + axe.

**Tech Stack:**
- Node 24 (ESM), com `node:test` para testes;
- `@google/design.md` 0.4.0 (exato);
- `tailwindcss` + `@tailwindcss/cli` v4;
- `yaml`, `culori`;
- `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`;
- `lucide-static`;
- `playwright` + `@axe-core/playwright`.

**Spec:** `docs/superpowers/specs/2026-12-14-ltco-design-system-design.md`

## Global Constraints

**Cores e tipografia**
- Cores oficiais exatas (hex em maiúsculas no DESIGN.md):
  - `electric-600` = `#1818E8`;
  - `carbon-900` = `#202027`;
  - `signal-300` = `#FCE803`.
- Neutros-âncora: `carbon-100` = `#F3F4F8`, `carbon-950` = `#161619`, `white` = `#FFFFFF`.
- Fontes: somente **IBM Plex Sans** e **IBM Plex Mono**.

**Nomes e idioma**
- Nomes de token em inglês, **planos**, casando `/^[a-zA-Z0-9][a-zA-Z0-9-]*$/`. Nada de grupos aninhados, porque o export `css-tailwind` quebra.
- Textos e regras em pt-BR.
- Os headings `##` do DESIGN.md usam os nomes canônicos do formato, nesta ordem: `Overview`, `Colors`, `Typography`, `Layout`, `Elevation & Depth`, `Shapes`, `Motion & Micro-interaction`, `Voice & Content Strategy`, `Components`, `Do's and Don'ts`.
- Papéis por tema usam os prefixos `light-`, `dark-`, `theme-electric-` e `theme-signal-`. As classes CSS são `.light`, `.dark`, `.theme-electric` e `.theme-signal`.
- Variáveis de runtime levam o prefixo `--ltco-` (ex.: `--ltco-bg`). Utilitários Tailwind usam o nome do papel (ex.: `bg-bg`, `text-fg`, `border-border`).

**Contraste**
- Texto ≥ 4.5:1 e elemento de interface ≥ 3:1. O build falha se algum par obrigatório não passar.

**Dependências**
- O npm desta máquina tem `min-release-age=7`. Instale com `npm i -D <pkg>` sem fixar a versão mais nova (o npm escolhe a mais recente permitida), exceto `@google/design.md`, que fica exatamente em `0.4.0`.

**Git**
- Git flow: trabalho no branch `feature/design-system` (já criado a partir de `develop`; `master` é o principal).
- Commits em pt-BR, no estilo convencional (`feat:`, `docs:`, `test:`, `chore:`), **sem** linha `Co-Authored-By`.
- Push só quando o usuário pedir.

**Artefatos**
- `dist/` e `site/` são versionados. `site/` é a raiz do GitHub Pages: todos os links são relativos, porque o site roda em `/<repo>/`.

## Review Focus

1. **Tema salvo inválido ou `localStorage` bloqueado** (aba privada, valor `"banana"`): o tema cai em `auto`, nada lança exceção e o modo correto é aplicado antes da pintura. É coberto na Task 8.
2. **Projeto consumidor que importa `dist/ltco.css` de outra pasta:**
   - as fontes resolvem;
   - `bg-surface`, `type-body-md` e `dark:` funcionam.

   É coberto na Task 7.
3. **Alguém edita uma cor no DESIGN.md e quebra o contraste:** o build falha nomeando tema, par e razão (ex.: `light: link sobre bg = 1.26:1 (mín. 4.5)`). É coberto nas Tasks 3 e 7.
4. **Token com nome inválido ou aninhado:** o build falha com a mensagem do CLI, e o `dist/` existente fica intacto. É coberto na Task 7.
5. **Temas aninhados** (`.theme-signal` dentro de `.theme-electric` dentro de `.dark`): vale o papel do tema mais próximo. É coberto na Task 9.

---

## Estrutura de arquivos

```
package.json · package-lock.json · .gitignore
DESIGN.md                         fonte única
scripts/lib/design-file.mjs       readDesign(): YAML + resolução de {refs}
scripts/lib/official-cli.mjs      runLint(), exportFormat(): wrapper do CLI oficial
scripts/lib/color.mjs             toHex(), contrastRatio(), oklchOf(), makeRamp()
scripts/lib/ramps.mjs             RAMP_SPECS, STEPS
scripts/palette.mjs               CLI: imprime as rampas em YAML
scripts/lib/roles.mjs             THEMES, ROLES, CHART_ROLES, REQUIRED_PAIRS
scripts/lib/contrast.mjs          missingRoles(), checkContrast(), formatFailure()
scripts/check-contrast.mjs        CLI de contraste
scripts/lib/theme.mjs             filterOfficialTheme(), buildThemeAdditions()
scripts/lib/modes.mjs             buildModes()
scripts/lib/type-utilities.mjs    buildTypeUtilities()
scripts/build.mjs                 build(): orquestra e grava dist/ atomicamente
src/base.css                      @font-face, variant dark, base, reduced-motion (escrito à mão)
src/theme-init.js                 window.ltcoTheme (escrito à mão)
dist/                             gerado: tokens.json, theme.css, modes.css, base.css, ltco.css, theme-init.js, fonts/
assets/logo/                      ltco-wordmark.svg, ltco-symbol.svg, ltco-symbol-1200.png, ltco-icon.png
site-src/layout.html              layout compartilhado ({{title}}, {{nav}}, {{toc}}, {{content}})
site-src/pages/*.html             index, fundamentos, componentes, dados, slides
src/site.css · src/site.js        entrada Tailwind do site · JS do site (tema, amostras, gráficos, slides, demos)
scripts/build-site.mjs            buildSite(): monta site/ (páginas + assets) e compila o CSS
site/                             GERADO e versionado: raiz do GitHub Pages
.github/workflows/pages.yml       publica site/ no GitHub Pages a cada push em master
scripts/snap.mjs                  Playwright + axe sobre as páginas de site/
tests/*.test.mjs · tests/fixtures/*.md · tests/ui/sections.mjs
README.md
```

Desvio consciente da spec §6.1: as fontes ficam em `dist/fonts/`, e não em `fonts/` na raiz. Assim o `url()` relativo funciona para quem importa `dist/ltco.css`.

---

### Task 1: Base do projeto e leitura do DESIGN.md

**Files:**
- Create: `package.json`, `.gitignore`, `scripts/lib/design-file.mjs`, `scripts/lib/official-cli.mjs`, `scripts/lint.mjs`
- Test: `tests/design-file.test.mjs`, `tests/fixtures/minimal.md`, `tests/fixtures/nested.md`, `tests/fixtures/circular.md`

**Interfaces:**
- Produces:
  - `readDesign(path: string): { raw: object, tokens: object, body: string }`. Em `tokens`, toda string no formato exato `{group.name}` é resolvida recursivamente. `group` é a chave de topo e `name` é o resto, sem pontos.
  - Lança `Error(/circular/i)` em ciclos e `Error(/não encontrado/)` para referência inexistente.
  - `runLint(path): Promise<{ errors: number, warnings: number, findings: object[] }>`
  - `exportFormat(path, format: 'css-tailwind'|'dtcg'): Promise<string>`. Lança `Error` com a mensagem do CLI quando ele devolve `{"error":…}` ou sai com código ≠ 0.

- [ ] **Step 1: Configurar o pacote.**
  - Crie `package.json`:
    - `"name": "@ltco/design-system"`, `"version": "0.1.0"`, `"private": true`, `"type": "module"`;
    - scripts `test: node --test tests/`, `lint: node scripts/lint.mjs`, `palette`, `contrast`, `build`, `dev`, `test:ui`, preenchidos nas tasks seguintes.
  - `npm i -D @google/design.md@0.4.0 --save-exact yaml culori`.
  - `.gitignore`: `node_modules/`, `.snaps/`, `tests/.tmp/`.
- [ ] **Step 2: Escrever os testes que devem falhar.**
  - `minimal.md` tem:
    - `primary`, `on-primary`, `white`, `carbon-900`;
    - `light-bg: "{colors.white}"`;
    - `typography.body-md`, `rounded.md`;
    - um componente que referencia `{colors.primary}`.
  - Asserções:
    - `readDesign(minimal).tokens.colors['light-bg'] === '#FFFFFF'`;
    - `body.startsWith('## Overview')`;
    - `circular.md` lança `/circular/i`;
    - `await runLint(minimal)` tem `errors === 0`;
    - `exportFormat(minimal,'css-tailwind')` contém `--color-primary: #1818e8`;
    - `exportFormat(nested,'css-tailwind')` rejeita com `/INVALID_TOKEN_NAME/` (`nested.md` usa `electric: {"50": …}`).
- [ ] **Step 3:** `npm test` deve FALHAR (módulos inexistentes).
- [ ] **Step 4: Implementar.**
  - Em `design-file.mjs`: separe o front matter entre `---` e faça o parse com `yaml`.
  - Em `official-cli.mjs`: rode `execFile` no binário de `node_modules/.bin` do pacote (confira o nome do bin) e faça o parse do JSON do lint.
  - Crie `scripts/lint.mjs`, que chama `runLint('DESIGN.md')`, imprime o resumo e sai com 1 se `errors > 0`.
- [ ] **Step 5:** `npm test` deve PASSAR.
- [ ] **Step 6:** `git add -A && git commit -m "chore: base do projeto e leitura do DESIGN.md"`

---

### Task 2: Gerador de rampas de cor

**Files:**
- Create: `scripts/lib/color.mjs`, `scripts/lib/ramps.mjs`, `scripts/palette.mjs`
- Test: `tests/color.test.mjs`

**Interfaces:**
- Consumes: nada.
- Produces:
  - `STEPS = ['50','100','200','300','400','500','600','700','800','900','950']`
  - `RAMP_SPECS: Record<'electric'|'signal'|'carbon'|'red'|'orange'|'green'|'cyan'|'violet'|'pink', { lightness: Record<step,number>, chroma: number|Record<step,number>, hue: number|Record<step,number>, anchors: Record<step,string> }>`. Carbon tem também o passo `'850'`.
  - `toHex(color: string): string` devolve `#RRGGBB` em maiúsculas.
  - `contrastRatio(a: string, b: string): number` (WCAG 2.x).
  - `oklchOf(hex): { l, c, h }`
  - `makeRamp(spec): Record<string,string>`. Âncoras saem exatas. Os outros passos são `oklch(l c h)` passados por `toGamut('rgb','oklch')` do culori e depois `toHex`.
  - `palette.mjs` imprime em stdout linhas YAML `  <ramp>-<step>: "#HEX"` para todas as rampas, e `white`/`black`.

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - Contraste:
    - `contrastRatio('#1818E8','#FFFFFF')` ≈ 8.99 (±0.01);
    - `('#FCE803','#FFFFFF')` ≈ 1.26;
    - `('#FCE803','#202027')` ≈ 12.86.
  - Âncoras exatas: `electric-600 #1818E8`, `signal-300 #FCE803`, `carbon-100 #F3F4F8`, `carbon-900 #202027`, `carbon-950 #161619`.
  - Cada rampa tem os 11 `STEPS`, e carbon tem também o `850`.
  - O L do OKLCH é estritamente decrescente ao longo dos passos de toda rampa (com o `850` entre `800` e `900`).
  - O matiz de `electric-100` a `electric-400` fica a ±8° de 266, ou seja, o gamut mapping não distorceu o tom.
  - Signal: `oklchOf(signal-700).h < oklchOf(signal-300).h - 15` (indo para o âmbar).
  - A saída de `palette.mjs`, parseada como YAML, tem `electric-600: '#1818E8'`.
- [ ] **Step 2:** `npm test` deve FALHAR.
- [ ] **Step 3: Implementar.**
  - Pontos de partida de L, que você pode ajustar para passar nos contrastes da Task 4:
    - **electric:** 50 .97 · 100 .93 · 200 .87 · 300 .78 · 400 .68 · 500 .56 · 600 âncora · 700 .38 · 800 .32 · 900 .26 · 950 .20 (h 266, c até .28);
    - **signal:** 50 .99 · 100 .975 · 200 .955 · 300 âncora · 400 .86 · 500 .78 · 600 .68 · 700 .57 · 800 .47 · 900 .39 · 950 .28 (h de 103 caindo até ~70 no 700–950);
    - **carbon:** 50 .985 · 100 âncora · 200 .92 · 300 .86 · 400 .71 · 500 .56 · 600 .45 · 700 .37 · 800 .31 · 850 .275 · 900 âncora · 950 âncora (h 285, c .012).
  - Extras usam a curva da electric, com h: red 25, orange 50, green 150, cyan 215, violet 295, pink 350, e c até .22.
  - Adicione o script npm `palette: node scripts/palette.mjs`.
- [ ] **Step 4:** `npm test` deve PASSAR.
- [ ] **Step 5:** `git add -A && git commit -m "feat: gerador de rampas OKLCH com âncoras oficiais"`

---

### Task 3: Papéis semânticos e verificação de contraste

**Files:**
- Create: `scripts/lib/roles.mjs`, `scripts/lib/contrast.mjs`, `scripts/check-contrast.mjs`
- Test: `tests/contrast.test.mjs`

**Interfaces:**
- Consumes: `readDesign` (Task 1), `contrastRatio` (Task 2).
- Produces:
  - `THEMES = ['light','dark','theme-electric','theme-signal']`
  - `STATUS = ['success','warning','danger','info']`
  - `ROLES`: 18 papéis centrais mais os de status:
    - centrais: `bg, bg-subtle, surface, surface-raised, inset, fg, fg-muted, fg-subtle, border, border-strong, primary, primary-hover, on-primary, link, fg-brand, accent, on-accent, ring`;
    - para cada status `s`: `s-fg, s-bg, s-border, s-solid, on-s` (38 no total).
  - `CHART_ROLES = ['chart-1'…'chart-8']`, só em light e dark.
  - `SHADOW_ROLES = ['shadow-xs','shadow-sm','shadow-md','shadow-lg']`, só em light e dark, no grupo `elevation`.
  - `REQUIRED_PAIRS: Array<{ fg: string, bg: string, min: 4.5|3, themes: string[] }>`:
    - **4.5, todos os temas:**
      - `fg` sobre `bg`, `bg-subtle`, `surface`, `surface-raised` e `inset`;
      - `fg-muted` sobre `bg` e `surface`;
      - `link` sobre `bg` e `surface`;
      - `fg-brand` sobre `bg`;
      - `on-primary` sobre `primary` e `primary-hover`;
      - `on-accent` sobre `accent`;
      - `s-fg` sobre `s-bg`;
      - `on-s` sobre `s-solid`.
    - **4.5, só light e dark:** `s-fg` sobre `bg`.
    - **3, todos os temas:** `ring` sobre `bg` e `surface`; `border-strong` sobre `bg`.
    - **3, só light e dark:** `chart-N` sobre `bg`.
  - `missingRoles(tokens): string[]`, por exemplo `['dark-ring']`. Verifica só `colors`: `ROLES` em todos os temas e `CHART_ROLES` em light/dark. As sombras são verificadas na Task 5.
  - `checkContrast(tokens): Array<{ theme, fg, bg, ratio, min }>`, que devolve só as falhas.
  - `formatFailure(f): string`, no formato `"light: link sobre bg = 1.26:1 (mín. 4.5)"`.
  - `check-contrast.mjs [path=DESIGN.md]` sai com 1 e imprime cada falha ou papel ausente.

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - Monte no próprio teste um `tokens` completo e válido, com um helper `validTokens()`.
  - Asserções:
    - `checkContrast(validTokens())` deepEquals `[]`;
    - com `light-link = '#FCE803'`, a falha `{theme:'light', fg:'link', bg:'bg'}` aparece com ratio ≈ 1.26;
    - `formatFailure` dessa falha é `'light: link sobre bg = 1.26:1 (mín. 4.5)'`;
    - removendo `dark-ring`, `missingRoles` contém `'dark-ring'`;
    - o CLI, rodado sobre um arquivo escrito em `tests/.tmp/` com a falha, sai com código 1 e o stdout contém a mesma linha.
- [ ] **Step 2:** `npm test` deve FALHAR.
- [ ] **Step 3: Implementar.** Adicione o script npm `contrast: node scripts/check-contrast.mjs`.
- [ ] **Step 4:** `npm test` deve PASSAR.
- [ ] **Step 5:** `git add -A && git commit -m "feat: papéis semânticos e verificação de contraste"`

---

### Task 4: DESIGN.md — cores

**Files:**
- Create: `DESIGN.md`, com o front matter `version: alpha`, `name: LTCO Design System` e `description`, mais `colors`, e as seções `## Overview` e `## Colors`
- Test: `tests/design-colors.test.mjs`

**Interfaces:**
- Consumes: `palette.mjs`/`makeRamp`, `RAMP_SPECS`, `ROLES`, `checkContrast`, `missingRoles`, `runLint`.
- Produces: tokens de cor finais:
  - `<ramp>-<step>`, `white` (`#FFFFFF`), `black`;
  - `primary` e `on-primary` no topo, exigidos pelo lint;
  - `<theme>-<role>` para todos os temas e papéis;
  - `light-chart-1…8` e `dark-chart-1…8`.

  Os papéis são escritos como referências (`"{colors.carbon-900}"`).

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - Âncoras exatas, como na Task 2.
  - Todo `<ramp>-<step>` do DESIGN.md é igual a `makeRamp(RAMP_SPECS[ramp])`, para o arquivo não se desencontrar do gerador.
  - Valores de papel:
    - `light-primary` e `dark-primary` são `#1818E8`;
    - `light-bg` é `#FFFFFF`, `dark-bg` é `#202027` e `dark-bg-subtle` é `#161619`;
    - `light-accent` é `#FCE803`;
    - `theme-electric-bg` é `#1818E8` e `theme-signal-bg` é `#FCE803`;
    - `theme-electric-primary` é `#FFFFFF`, e `theme-electric-on-primary` é `#1818E8`.
  - Integridade:
    - `missingRoles(tokens)` está vazio;
    - `checkContrast(tokens)` está vazio;
    - `runLint('DESIGN.md').errors === 0`.
- [ ] **Step 2:** `npm test` deve FALHAR (sem DESIGN.md).
- [ ] **Step 3: Escrever os tokens de cor.**
  - Cole a saída de `npm run palette`.
  - Mapeie os papéis de light e dark conforme a tabela da spec §6.3. As regras dos temas electric e signal estão na spec §6.3, parágrafo "Os temas de superfície…".
  - Nos temas electric e signal, os papéis de status repetem os do light.
  - Se algum par falhar, ajuste o `lightness` em `RAMP_SPECS`, regenere e cole de novo. Nunca mexa nas âncoras.
- [ ] **Step 4: Definir a paleta de gráficos.**
  - Invoque a skill **dataviz** e siga o método e o validador dela para a categórica de 8 cores, nas versões light e dark.
  - Regras: electric primeiro; signal em segundo no dark e um tom signal mais escuro no light; ≥ 3:1 sobre `bg`.
  - Registre o resultado do validador no texto de `## Colors`.
- [ ] **Step 5: Escrever o texto em pt-BR.**
  - `## Overview`: intenção da marca e personalidade (spec §1).
  - `## Colors`:
    - as rampas e os papéis;
    - a tabela "Combinações aprovadas" (pares e razões da spec §4, mais os temas);
    - receitas da paleta sequencial (electric) e da divergente (electric ↔ carbon-100 ↔ signal/orange);
    - "Light/dark em uso" (spec §6.12), com o snippet opcional por horário (19h–5h) do site atual.
- [ ] **Step 6:** `npm test` e `npm run lint` devem PASSAR (lint sem erros; os avisos `orphaned-tokens` são esperados).
- [ ] **Step 7:** `git add -A && git commit -m "feat: tokens de cor, papéis e paleta de dados no DESIGN.md"`

---

### Task 5: DESIGN.md — tipografia, layout, formas, elevação, movimento e voz

**Files:**
- Modify: `DESIGN.md`. Acrescente `typography`, `rounded`, `spacing`, `duration`, `easing`, `motion` e `elevation` ao front matter, e as seções de `Typography` até `Voice & Content Strategy`.
- Test: `tests/design-foundations.test.mjs`

**Interfaces:**
- Produces: tokens com os nomes e valores abaixo, que as Tasks 7 e 9–13 consomem.
  - **`typography`:** cada token com `fontFamily`, `fontSize` (rem), `fontWeight`, `lineHeight` (rem) e `letterSpacing` (em). Os de dados têm também `fontFeature: '"tnum"'`. Tamanhos:

    | Token | Tamanho |
    |---|---|
    | `display-2xl` | 6rem |
    | `display-xl` | 4.5rem |
    | `display-lg` | 3.75rem |
    | `display-mono` | 3.75rem (Mono 700) |
    | `headline-lg` | 3rem |
    | `headline-md` | 2.25rem |
    | `headline-sm` | 1.875rem |
    | `title-lg` | 1.5rem |
    | `title-md` | 1.25rem |
    | `body-lg` | 1.125rem |
    | `body-md` | 1rem |
    | `body-sm` | 0.875rem |
    | `label-md` | 0.875rem |
    | `label-sm` | 0.75rem |
    | `overline` | 0.75rem (Mono 500, 0.08em) |
    | `code` | 0.875rem (Mono 400) |
    | `data-xl` | 3rem |
    | `data-lg` | 1.875rem |
    | `data-md` | 1.25rem (Mono 500) |
    | `slide-title` | 6rem |
    | `slide-heading` | 4rem |
    | `slide-body` | 2rem |
    | `slide-caption` | 1.5rem |

    Os tokens display, headline, title e slide-title/heading são Sans 600 com tracking negativo. Body e slide-body/caption são Sans 400, e label é Sans 500.
  - **`rounded`:** `none 0px`, `xs 2px`, `sm 4px`, `md 6px`, `lg 8px`, `xl 12px`, `2xl 16px`, `full 9999px`.
  - **`spacing`:**
    - `gutter-mobile 16px`, `gutter 24px`;
    - `section-sm 64px`, `section-md 96px`, `section-lg 128px`;
    - `stack-xs 8px`, `stack-sm 16px`, `stack-md 24px`, `stack-lg 40px`, `stack-xl 64px`;
    - `container-prose 720px`, `container-content 1280px`, `container-wide 1440px`;
    - `sidebar 256px`, `sidebar-collapsed 64px`, `topbar 56px`;
    - `slide-margin-x 96px`, `slide-margin-y 80px`, `slide-gutter 32px`.
  - **`duration`** (chave nossa, ignorada pelo CLI): `instant 80ms`, `fast 150ms`, `base 240ms`, `slow 400ms`, `slower 640ms`, `cursor-blink 530ms`.
  - **`easing`** (chave nossa):
    - `standard: cubic-bezier(0.2, 0, 0, 1)`;
    - `enter: cubic-bezier(0, 0, 0, 1)`;
    - `exit: cubic-bezier(0.3, 0, 1, 1)`;
    - `emphasized: cubic-bezier(0.2, 0, 0, 1.2)`.
  - **`motion`:** `state-change` (`{duration.fast}`/`{easing.standard}`), `surface-enter` (base/enter), `surface-exit` (fast/exit) e `page-transition` (slow/standard), cada um com `delay: 0ms`.
  - **`elevation`:**
    - `glow: "0 15px 26px -6px rgb(24 24 232 / 0.45)"`;
    - `light-shadow-xs…lg` e `dark-shadow-xs…lg`, com cor do Graphite Ink e alfa maior no dark.

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - Toda `fontFamily` está em {IBM Plex Sans, IBM Plex Mono}.
  - As chaves de `typography` são exatamente a lista acima, com os `fontSize` acima.
  - `rounded`, `spacing` e `duration` deepEqual aos mapas acima.
  - `tokens.motion['state-change']` deepEquals `{ duration:'150ms', delay:'0ms', timingFunction:'cubic-bezier(0.2, 0, 0, 1)' }` depois de resolvido.
  - `elevation.glow` é exato, e os `light-shadow-*`/`dark-shadow-*` existem.
  - Os headings `##` do body, em ordem, são iguais à lista das Global Constraints até `Voice & Content Strategy`.
  - O lint não tem erros nem avisos `section-order`.
- [ ] **Step 2:** `npm test` deve FALHAR.
- [ ] **Step 3: Escrever os tokens e o texto em pt-BR**, conforme a spec:
  - §6.5: papéis de Sans e Mono e quando usar `display-mono`;
  - §6.6: grid de 12 colunas e formatos de dashboard, slide e social/motion com áreas seguras;
  - §6.7: tabela de raios e uso;
  - §6.8: borda antes de sombra e regra do glow;
  - §6.9:
    - papéis de movimento;
    - tabela de durações em frames a 30 e 60 fps;
    - movimentos de marca (type-on, cursor a 530ms, entrada do `./>`);
    - `prefers-reduced-motion`;
  - §6.10: voz e conteúdo.
- [ ] **Step 4:** `npm test` e `npm run lint` devem PASSAR.
- [ ] **Step 5:** `git add -A && git commit -m "feat: tipografia, layout, formas, elevação e movimento no DESIGN.md"`

---

### Task 6: DESIGN.md — componentes e Do's and Don'ts

**Files:**
- Modify: `DESIGN.md`, acrescentando `components` ao front matter e as seções `## Components` e `## Do's and Don'ts`
- Test: `tests/design-components.test.mjs`

**Interfaces:**
- Produces: `components` com estas chaves, que os nomes e estados do showcase seguem:
  - **botões:** `button-primary`, `button-primary-hover`, `button-secondary`, `button-outline`, `button-ghost`, `button-accent`, `button-danger`, `button-sm`, `button-lg`;
  - **formulário:** `input`, `input-error`, `checkbox`, `switch`;
  - **feedback:** `badge`, `alert-success`, `alert-warning`, `alert-danger`, `alert-info`, `toast`;
  - **estrutura:** `card`, `tabs`, `nav-top`, `nav-sidebar`, `table-header`, `table-row`, `dialog`, `menu`, `tooltip`, `avatar`;
  - **dados e mídia:** `kpi`, `code-block`, `slide`.

  As únicas propriedades permitidas são `backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height` e `width`. As cores referenciam papéis `light-*`.

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - As chaves de `components` contêm a lista acima.
  - Toda subchave está no conjunto permitido.
  - `readDesign` não lança erro (todas as referências resolvem).
  - O lint tem 0 erros e 0 findings com `rule === 'contrast-ratio'`.
  - O body contém `## Components` e `## Do's and Don'ts`, nesta ordem e no fim.
- [ ] **Step 2:** `npm test` deve FALHAR.
- [ ] **Step 3: Escrever os tokens e o texto.**
  - `## Components`:
    - descreva cada família da spec §6.11, com variantes e estados (hover, focus, disabled, loading, erro);
    - explique que cada referência `light-*` vira o papel equivalente no tema ativo;
    - cite os ícones Lucide com traço 1.5.
  - `## Do's and Don'ts`: inclua os anti-objetivos da spec §2 e as proibições de contraste de §4.
- [ ] **Step 4:** `npm test` e `npm run lint` devem PASSAR.
- [ ] **Step 5:** `git add -A && git commit -m "feat: tokens de componentes e regras de uso no DESIGN.md"`

---

### Task 7: Build do `dist/`

**Files:**
- Create: `scripts/lib/theme.mjs`, `scripts/lib/modes.mjs`, `scripts/lib/type-utilities.mjs`, `scripts/build.mjs`, `src/base.css`
- Test: `tests/build.test.mjs`, `tests/fixtures/consumer/index.html`

**Interfaces:**
- Consumes: `readDesign`, `runLint`, `exportFormat`, `missingRoles`, `checkContrast`, `formatFailure`, `THEMES`, `ROLES`, `CHART_ROLES`, `SHADOW_ROLES`.
- Produces:
  - **`filterOfficialTheme(css: string): string`**
    - Troca `@theme {` por `@theme static {` e insere `--color-*: initial;` no topo.
    - Mantém `--color-<ramp>-<step>`, `--color-white`, `--color-black`, `--text-*`, `--leading-*`, `--tracking-*`, `--radius-*` e `--spacing-*`.
    - Remove as outras `--color-*` (como `primary` e `<theme>-*`), as `--font-<typo>` e `--font-weight-<typo>`, e as `--spacing-container-*`.
  - **`buildThemeAdditions(tokens): string`**, um bloco `@theme { … }` com:
    - `--font-sans: "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif;`
    - `--font-mono: "IBM Plex Mono", ui-monospace, monospace;`
    - para cada token de tipografia, `--text-<t>--line-height`, `--text-<t>--letter-spacing` e `--text-<t>--font-weight`;
    - `--container-<x>` para cada `spacing.container-<x>`;
    - `--ease-<name>`, `--duration-<name>` e `--shadow-glow`.
  - **`buildModes(tokens): string`**
    - `:root, .light { color-scheme: light; --ltco-<role>: … }`, depois `.dark { color-scheme: dark; … }`, `.theme-electric { … }` e `.theme-signal { … }`, nesta ordem.
    - Os papéis incluem `chart-*` e `shadow-*` quando existem no tema.
    - `.light, .dark, .theme-electric, .theme-signal { background-color: var(--ltco-bg); color: var(--ltco-fg); }`
    - `@theme inline { --color-<role>: var(--ltco-<role>); …; --shadow-xs…lg: var(--ltco-shadow-…); }`
  - **`buildTypeUtilities(tokens): string`**: um `@utility type-<t> { font-family; font-size; line-height; letter-spacing; font-weight; }` por token.
    - A família é `var(--font-sans)` ou `var(--font-mono)`.
    - `overline` recebe `text-transform: uppercase`.
    - Tokens com `fontFeature` recebem `font-variant-numeric: tabular-nums`.
  - **`build({ designPath = 'DESIGN.md', outDir = 'dist' } = {}): Promise<{ files: string[] }>`**
    1. Lint, que falha em erros.
    2. Exporta o DTCG e o `css-tailwind`. Isso valida os nomes, então um token inválido falha aqui.
    3. Verifica papéis e contraste. Se falhar, lança `Error` com as linhas de `formatFailure`.
    4. Monta `tokens.json` (DTCG) e `theme.css` (export filtrado, adições e utilitários de tipografia).
    5. Escreve `modes.css`.
    6. Copia `src/base.css` e os woff2 para `fonts/`.
    7. Escreve `ltco.css`.
    8. Grava tudo em `outDir + '.tmp-' + pid` e só no fim troca pelo `outDir` (rename). Em qualquer erro, apaga o temporário e mantém o `outDir` antigo.
  - **`dist/ltco.css`** = `@import "tailwindcss";` `@import "./theme.css";` `@import "./modes.css";` `@import "./base.css";`
  - **`src/base.css`:**
    - `@font-face` para Sans 400/500/600/700 e 400 itálico, e Mono 400/500/600/700, subsets latin e latin-ext (arquivos de `@fontsource/*/files/`, com o `unicode-range` copiado do CSS do fontsource) e `font-display: swap`;
    - `@custom-variant dark (&:where(.dark, .dark *));`
    - em `@layer base`: `html` com `font-family: var(--font-sans)`, fundo `--color-bg` e cor `--color-fg`; `:focus-visible` com outline de 2px em `--color-ring` e offset de 2px; `::selection` em accent/on-accent;
    - um bloco `prefers-reduced-motion: reduce` que zera animações e transições.

- [ ] **Step 1: Escrever os testes que devem falhar.**
  - **Unidade:**
    - `filterOfficialTheme` sobre uma amostra mantém `--color-electric-600` e remove `--color-light-bg`, `--color-primary`, `--font-body-md`, `--font-weight-body-md` e `--spacing-container-prose`;
    - a saída começa com `@theme static {` e contém `--color-*: initial`.
  - **Adições:** `buildThemeAdditions(tokens reais)` contém:
    - `--font-sans: "IBM Plex Sans"`;
    - `--text-body-md--line-height: 1.5rem`;
    - `--container-prose: 720px`;
    - `--ease-standard: cubic-bezier(0.2, 0, 0, 1)`;
    - `--duration-fast: 150ms`;
    - `--shadow-glow: 0 15px 26px -6px rgb(24 24 232 / 0.45)`.
  - **Modos:** `buildModes` contém:
    - `--ltco-bg: #FFFFFF` no bloco `:root, .light`;
    - `--ltco-bg: #202027` no `.dark`;
    - `--ltco-bg: #1818E8` no `.theme-electric`;
    - `--color-bg: var(--ltco-bg)`;
    - `--shadow-md: var(--ltco-shadow-md)`.
  - **Tipografia:** `buildTypeUtilities` contém `@utility type-overline` com `var(--font-mono)` e `uppercase`, e `type-data-lg` com `tabular-nums`.
  - **Integração:** `build({outDir: tests/.tmp/dist})` gera `tokens.json`, `theme.css`, `modes.css`, `base.css` e `ltco.css`, além da pasta `fonts/` com ≥ 18 woff2 (Sans 5 estilos × 2 subsets e Mono 4 × 2). `JSON.parse(tokens.json).color['electric-600'].$value.hex === '#1818e8'`.
  - **RF4:** com `tests/.tmp/dist-keep/sentinel.txt` já existente, `build({designPath:'tests/fixtures/nested.md', outDir:'tests/.tmp/dist-keep'})` rejeita com `/INVALID_TOKEN_NAME|electric\.50/`, e o `sentinel.txt` continua lá.
  - **RF3:** com uma cópia de DESIGN.md em `tests/.tmp/` trocando `light-link` por `"{colors.signal-300}"`, o build rejeita com uma mensagem que contém `light: link sobre bg`.
  - **RF2:**
    - Compile `tests/fixtures/consumer/input.css` (`@import "../../../dist/ltco.css"; @source "./index.html";`) com `npx @tailwindcss/cli -i … -o tests/.tmp/consumer.css`. O `index.html` usa `bg-surface type-body-md dark:bg-bg text-fg`.
    - A saída contém `.bg-surface`, `.type-body-md`, `@font-face` e `.dark`.
    - Todo `url(...)` de fonte na saída resolve para um arquivo existente a partir de `tests/.tmp/`.
- [ ] **Step 2:** `npm test` deve FALHAR.
- [ ] **Step 3: Implementar** conforme as interfaces, e:
  - `npm i -D tailwindcss @tailwindcss/cli @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono`;
  - scripts npm `build: node scripts/build.mjs && npm run build:showcase` e `build:showcase: tailwindcss -i showcase/showcase.css -o showcase/showcase.build.css --minify`;
  - nesta task o `build:showcase` pode ficar fora do `build` até a Task 9.
- [ ] **Step 4:** `npm test` deve PASSAR, e `node scripts/build.mjs` deve gerar `dist/`.
- [ ] **Step 5:** `git add -A && git commit -m "feat: build do dist com tema Tailwind, modos e fontes"`

---

### Task 8: Script de tema (light/dark/auto)

**Files:**
- Create: `src/theme-init.js`
- Modify: `scripts/build.mjs` (copiar para `dist/theme-init.js`)
- Test: `tests/theme-init.test.mjs`

**Interfaces:**
- Produces: um IIFE sem dependências que define `window.ltcoTheme = { get(): 'light'|'dark'|'auto', set(mode): void, resolved(): 'light'|'dark' }`.
  - A chave de storage é `ltco-theme`.
  - Ele aplica ou remove `.dark` no `document.documentElement`.
  - Em `auto`, segue `matchMedia('(prefers-color-scheme: dark)')` e escuta mudanças.
  - Todo acesso a `localStorage` fica em `try/catch`.
  - Vai inline ou como `<script src>` no `<head>`, antes do CSS.

- [ ] **Step 1: Escrever os testes que devem falhar.** Rode o arquivo com `node:vm`, usando `window`, `document.documentElement.classList`, `localStorage` e `matchMedia` falsos.
  - Sem storage e com o sistema em dark: `get()` é `'auto'`, e a classe `dark` está presente.
  - Storage com `'banana'`: `get()` é `'auto'`.
  - Getter de `localStorage` que lança erro: o script roda sem exceção, e `get()` é `'auto'` (**RF1**).
  - `set('dark')` grava `'dark'` e adiciona a classe. `set('light')` remove a classe.
  - Disparar o `change` do `matchMedia` em `auto` atualiza a classe.
- [ ] **Step 2:** `npm test` deve FALHAR.
- [ ] **Step 3: Implementar** e incluir a cópia no `build.mjs`. O teste de integração da Task 7 passa a esperar `theme-init.js`.
- [ ] **Step 4:** `npm test` deve PASSAR.
- [ ] **Step 5:** `git add -A && git commit -m "feat: script de tema light/dark/auto"`

---

### Task 9: Site — gerador, harness de UI e fundamentos

**Ruling (pedido do usuário em 2026-12-14):** o showcase deixa de ser um único `showcase/index.html` e vira um site estático multipágina para o GitHub Pages. A spec §6.13 (navegação lateral, toggle de tema, amostras com hex/token/contraste) continua valendo em cada página.

**Files:**
- Create:
  - `scripts/build-site.mjs`;
  - `site-src/layout.html`, `site-src/pages/index.html`, `site-src/pages/fundamentos.html`;
  - `src/site.css` (`@import "../site/assets/ltco/ltco.css"; @source "../site-src"; @source "./site.js";`);
  - `src/site.js`, `scripts/snap.mjs`, `tests/ui/sections.mjs`;
  - `tests/build-site.test.mjs`, `tests/fixtures/site-src/` (layout + 2 páginas mínimas);
  - `assets/logo/`, com:
    - `ltco-wordmark.svg` (de https://ltco.com.br/assets/ltco.svg);
    - `ltco-symbol.svg`, `ltco-symbol-1200.png` e `ltco-icon.png`, todos de `/mnt/c/Users/muril_/Documents/LTCO/`. Abra os PNGs para conferir antes.

  Os arquivos de logo ficam intactos (spec §9).
- Modify: `package.json`, com os scripts:
  - `build: node scripts/build.mjs && node scripts/build-site.mjs`;
  - `dev: node scripts/build-site.mjs && tailwindcss -i src/site.css -o site/assets/site.css --watch`;
  - `test:ui: node scripts/snap.mjs`.

**Interfaces:**
- Consumes: `dist/*`, os utilitários `type-*`, os papéis e as classes de tema.
- Produces:
  - **`PAGES`**, exportado de `build-site.mjs`: `[{file:'index.html',label:'Visão geral'},{file:'fundamentos.html',label:'Fundamentos'},{file:'componentes.html',label:'Componentes'},{file:'dados.html',label:'Dados e gráficos'},{file:'slides.html',label:'Slides'}]`. Só entram páginas que existem em `pages/`.
  - **`buildSite({ distDir='dist', srcDir='site-src', outDir='site', compileCss=true } = {}): Promise<{ pages: string[] }>`**
    1. Copia `dist/**` para `site/assets/ltco/`, `DESIGN.md` para `site/assets/ltco/DESIGN.md`, `assets/logo/*` para `site/assets/logo/` e `src/site.js` para `site/assets/site.js`.
    2. Para cada `pages/<f>.html`, cuja primeira linha é `<!-- title: … -->`, renderiza o layout:
       - `{{title}}`;
       - `{{nav}}`: links de `PAGES`, com `aria-current="page"` na página ativa;
       - `{{toc}}`: lista de âncoras gerada das tags `<section id="…" data-nav="Rótulo">` da página;
       - `{{content}}`.
    3. Escreve `site/.nojekyll`.
    4. Se `compileCss`, roda `tailwindcss -i src/site.css -o site/assets/site.css --minify`.
  - **Layout:**
    - O `<head>` carrega `assets/ltco/theme-init.js` antes de `assets/site.css`.
    - A topbar tem o wordmark, o `{{nav}}` e o toggle light/dark/auto.
    - A sidebar tem o `{{toc}}`.
    - Todos os `href`/`src` são relativos.
  - **`tests/ui/sections.mjs`:** `export const PAGE_SECTIONS = { 'index.html': [...], 'fundamentos.html': [...], … }`. Cada task de site acrescenta os seus ids.
  - **`snap.mjs`:** para cada página de `PAGE_SECTIONS` e cada `mode` em `['light','dark']`:
    - abre `file://…/site/<página>` no Chromium do Playwright;
    - grava `ltco-theme=<mode>` e recarrega;
    - falha com erro de console ou id ausente;
    - roda o axe (`withTags(['wcag2a','wcag2aa'])`) e falha com qualquer violação;
    - salva `.snaps/<página>-<mode>.png`.
  - Também verifica o **RF5** em `fundamentos.html`: dentro de `[data-test="nested-themes"]` (`.dark` > `.theme-electric` > `.theme-signal` > `p.text-fg[data-test="nested-fg"]`), a cor computada é `rgb(32, 32, 39)`.
  - **`site.js`:**
    - liga o toggle (`ltcoTheme.set`);
    - monta as amostras de cor lendo `getComputedStyle(documentElement).getPropertyValue('--color-<ramp>-<step>')`, com token, hex e contraste contra white e carbon-900.

- [ ] **Step 1: Escrever os testes que devem falhar** (`tests/build-site.test.mjs`).
  - Rode `buildSite({ srcDir:'tests/fixtures/site-src', outDir:'tests/.tmp/site', compileCss:false })`. Ele gera as duas páginas.
  - Na página A, o link para A tem `aria-current="page"`, e o de B não tem.
  - O `{{toc}}` de A lista os `data-nav` das suas sections, na ordem.
  - Existem `assets/ltco/ltco.css`, `assets/ltco/tokens.json`, `assets/ltco/DESIGN.md`, `assets/logo/ltco-symbol.svg` e `.nojekyll`.
  - Todo `href`/`src` das páginas geradas não começa com `/` nem com `http`, exceto links externos marcados com `rel="external"`, e resolve para um arquivo existente dentro de `outDir`.
- [ ] **Step 2: Preparar o harness.**
  - `npm i -D playwright @axe-core/playwright lucide-static` e `npx playwright install chromium`.
  - Defina `PAGE_SECTIONS` com `'index.html': ['visao-geral','como-usar']` e `'fundamentos.html': ['cores','combinacoes','tipografia','espacamento','formas','elevacao','movimento','grid','logo']`.
  - `npm test` e `npm run test:ui` devem FALHAR.
- [ ] **Step 3: Implementar e construir as páginas.**
  - **`buildSite`** conforme a interface.
  - **Layout:** minimalista, Mono para metadados e nenhum gradiente decorativo.
  - **`index.html`:**
    - `visao-geral`: o que é e os princípios;
    - `como-usar`: Tailwind, `theme-init.js` e links de download de `assets/ltco/tokens.json`, `assets/ltco/DESIGN.md` e `assets/ltco/ltco.css`.
  - **`fundamentos.html`:**
    - `cores`: rampas pelo JS, papéis por tema e o bloco RF5;
    - `combinacoes`;
    - `tipografia`: todos os `type-*`;
    - `espacamento`;
    - `formas`;
    - `elevacao`, incluindo o glow;
    - `movimento`: demos com "replay", type-on com cursor a 530ms e a tabela de frames;
    - `grid`;
    - `logo`: respiro, tamanho mínimo e o logo sobre white, carbon e electric.
  - Rode `npm run build`.
- [ ] **Step 4:** `npm test` e `npm run test:ui` devem PASSAR. Abra os snaps de light e dark e corrija o que estiver visualmente errado.
- [ ] **Step 5:** `git add -A && git commit -m "feat: site do design system com fundamentos e harness de UI"`

---

### Task 10: Site — componentes de ação, formulário e feedback

**Files:**
- Create: `site-src/pages/componentes.html`
- Modify: `src/site.js`, `tests/ui/sections.mjs`, `site/` (gerado)

**Interfaces:**
- Consumes: os tokens `button-*`, `input*`, `checkbox`, `switch`, `badge`, `alert-*` e `toast` (Task 6), e os papéis.
- Produces: em `componentes.html`, as seções `botoes`, `formularios` e `feedback`.

- [ ] **Step 1:** Acrescente `'componentes.html': ['botoes','formularios','feedback']`. `npm run test:ui` deve FALHAR.
- [ ] **Step 2: Construir as seções.**
  - **Receitas HTML + Tailwind:**
    - **botões:** todas as variantes e tamanhos, só ícone, loading e disabled;
    - **link;**
    - **field:** label, ajuda e erro com `aria-describedby`;
    - **controles:** input, textarea, select, checkbox, radio e switch (`role="switch"`);
    - **status:** badges e tags; alerts dos 4 status; toast acionado por botão; progress; skeleton; empty state.
  - Cada receita mostra o código num `<pre class="type-code">`.
  - Ícones: SVG inline de `node_modules/lucide-static/icons/` com `stroke-width="1.5"`.
  - Rode `npm run build`.
- [ ] **Step 3:** `npm run test:ui` deve PASSAR. Confira os snaps.
- [ ] **Step 4:** `git add -A && git commit -m "feat: componentes de ação, formulário e feedback"`

---

### Task 11: Site — estrutura, navegação, tabela e sobreposições

**Files:**
- Modify: `site-src/pages/componentes.html`, `src/site.js`, `tests/ui/sections.mjs`, `site/`

**Interfaces:**
- Produces: em `componentes.html`, as seções `estrutura` (card, tabs, avatar), `navegacao` (top nav, sidebar nav, breadcrumb, pagination), `tabela` e `sobreposicoes` (`<dialog>` nativo, dropdown menu, tooltip).

- [ ] **Step 1:** Acrescente os quatro ids a `componentes.html`. `npm run test:ui` deve FALHAR.
- [ ] **Step 2: Construir as seções.**
  - **Interação:**
    - tabs com `role="tablist"` e navegação por setas;
    - dialog que abre com botão e fecha com Esc;
    - menu com `aria-expanded`.
  - **Tabela:** cabeçalho Mono `label-sm`, `tabular-nums` e estado vazio.
  - Rode `npm run build`.
- [ ] **Step 3:** `npm run test:ui` deve PASSAR. Confira os snaps.
- [ ] **Step 4:** `git add -A && git commit -m "feat: componentes de estrutura, navegação, tabela e sobreposições"`

---

### Task 12: Site — dados e gráficos

**Files:**
- Create: `site-src/pages/dados.html`
- Modify: `src/site.js`, `tests/ui/sections.mjs`, `site/`

**Interfaces:**
- Consumes: `--color-chart-1…8`, a rampa electric e os tokens `kpi` e `code-block`.
- Produces: em `dados.html`, as seções `dados` (tiles de KPI com `type-data-*`, gráfico de linha, gráfico de barras e code block) e `paleta-dados` (categórica light/dark, sequencial e divergente).

- [ ] **Step 1:** Invoque a skill **dataviz** antes de escrever os gráficos. Acrescente `'dados.html': ['dados','paleta-dados']`. `npm run test:ui` deve FALHAR.
- [ ] **Step 2: Construir as seções.**
  - Gráficos em SVG inline, desenhados pelo `site.js` a partir de um dataset pequeno.
  - Estilo: cores de `var(--color-chart-N)`, grade em `--color-border`, rótulos em `type-label-sm font-mono` com `text-fg-muted`, legenda e título acessível.
  - Rode `npm run build`.
- [ ] **Step 3:** `npm run test:ui` deve PASSAR, e os gráficos devem ser legíveis nos snaps light e dark.
- [ ] **Step 4:** `git add -A && git commit -m "feat: página de dados e gráficos"`

---

### Task 13: Site — slides

**Files:**
- Create: `site-src/pages/slides.html`
- Modify: `src/site.js`, `tests/ui/sections.mjs`, `site/`

**Interfaces:**
- Consumes: `type-slide-*`, `spacing.slide-*` e `.theme-electric`/`.theme-signal`.
- Produces: em `slides.html`, a seção `slides`, com 5 layouts (capa, seção, conteúdo, métrica, citação). Cada um é um frame de 1920×1080 escalado por `transform: scale()` calculado no `site.js` (no resize).

- [ ] **Step 1:** Acrescente `'slides.html': ['slides']`. `npm run test:ui` deve FALHAR.
- [ ] **Step 2: Construir os layouts.**
  - A capa usa `.theme-electric` com o wordmark.
  - A seção usa `.theme-signal`.
  - A métrica usa `type-data-xl`.
  - As margens e o grid seguem a spec §6.6.
  - Rode `npm run build`.
- [ ] **Step 3:** `npm run test:ui` deve PASSAR. Confira os snaps.
- [ ] **Step 4:** `git add -A && git commit -m "feat: página de slides"`

---

### Task 14: GitHub Pages, README e verificação final

**Files:**
- Create: `.github/workflows/pages.yml`, `README.md`, `tests/pages-workflow.test.mjs`

**Interfaces:**
- Consumes: tudo o que veio antes.
- Produces: o workflow `pages.yml`.
  - Dispara em `push` para `master` e em `workflow_dispatch`.
  - Tem `permissions: { pages: write, id-token: write, contents: read }`.
  - O job usa `actions/configure-pages`, `actions/upload-pages-artifact` com `path: site` e `actions/deploy-pages`.
  - Não roda build no CI, porque `site/` é versionado.

- [ ] **Step 1: Escrever o teste que deve falhar.** O `pages.yml`, parseado com `yaml`, dispara em `master`, tem o `path: site` no upload e usa `deploy-pages`. `npm test` deve FALHAR.
- [ ] **Step 2: Criar o workflow.** `npm test` deve PASSAR.
- [ ] **Step 3: Escrever o `README.md` (pt-BR).**
  - O que é o projeto, e que o DESIGN.md é a fonte única.
  - **Como consumir:**
    - Tailwind v4: `@import "…/dist/ltco.css"` e `theme-init.js` no `<head>`;
    - `tokens.json` para Figma (Tokens Studio), slides e motion;
    - repositório como dependência git.
  - **Scripts:** `lint`, `palette`, `contrast`, `build`, `dev`, `test` e `test:ui`.
  - **Fluxo de mudança:** editar o DESIGN.md → `npm run build` → `npm test` → `npm run test:ui`.
  - **Publicar no GitHub Pages:**
    - em Settings → Pages → Source, escolha "GitHub Actions";
    - o site sobe a cada push em `master`;
    - em repositório privado, o Pages exige plano pago do GitHub.
  - **Git flow:** `master`, `develop` e `feature/*`.
- [ ] **Step 4: Rodar a verificação completa.**
  - `npm run lint && npm test && npm run build && npm run test:ui` deve passar.
  - `git status` só deve mostrar o que é esperado.
  - Revise os snaps finais de light e dark.
- [ ] **Step 5:** `git add -A && git commit -m "docs: README e publicação no GitHub Pages"`
- [ ] **Step 6:** Faça a revisão final e o encerramento conforme `superpowers:executing-plans`. Um `git flow feature finish design-system` faz o merge `--no-ff` em `develop`. Release para `master` e push só com pedido do usuário.
