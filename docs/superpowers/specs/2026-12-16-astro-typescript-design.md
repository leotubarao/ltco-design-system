# LTCO Design System — Migração para Astro + TypeScript — Design

Data: 2026-12-16 · Status: aguardando aprovação

## 1. Intenção

A v1 do design system está pronta e fechada em `develop` (merge `2588e0f`). Ela tem `DESIGN.md`, o pacote em `dist/`, o site de documentação em HTML estático e os testes. Funciona, mas a estrutura ficou **difícil de enxergar**: o código está espalhado em seis lugares (`scripts/`, `scripts/lib/`, `src/`, `site-src/`, `site/` e `assets/`), e o site é montado por um gerador próprio (`scripts/build-site.mjs`), com marcações inventadas como `<example>` e `{{icon:…}}`.

O usuário quer:

- montar as páginas com uma **ferramenta de mercado**: o Astro, escolhido entre Astro e Vite;
- concentrar **o código em `src/`**;
- ter **o projeto em TypeScript**.

A v1 é a referência de conteúdo, visual e comportamento: a migração não muda o que o design system é, muda como ele é feito.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- Site de documentação em **Astro**:
  - páginas `.astro`;
  - um layout;
  - componentes reaproveitáveis (exemplo com código, slide, gráfico, rampa de cor…).
- **Todo o código em `src/`, em TypeScript**: o build dos tokens, os scripts do navegador e os componentes.
- `DESIGN.md` continua a **fonte única**.
- `dist/` continua o **pacote para outros projetos**, com os mesmos arquivos e a mesma API: `ltco.css`, `theme.css`, `modes.css`, `base.css`, `fonts.css`, `fonts/`, `tokens.json` e `theme-init.js`.
- **Paridade com a v1:** as 5 páginas com o mesmo conteúdo, visual e interações, em light e dark.
- **Raiz do repositório enxuta:** saem `scripts/`, `site-src/`, `site/` e `assets/`.
- O site é **gerado no CI** e publicado no GitHub Pages **com domínio próprio**, servido na raiz.

**Não-objetivos (agora)**
- Redesenhar páginas ou mudar tokens e cores.
- Transformar as receitas em componentes React/Vue. Elas continuam sendo HTML + classes Tailwind, e o componente `.astro` é só a forma de mostrá-las no site.
- Publicar no npm.
- Configurar o DNS e o domínio. Isso o usuário faz no provedor e em Settings → Pages; no código, o domínio é uma linha de configuração.

**Anti-objetivos** (contariam como falha mesmo que tudo "funcione")
- Um projeto que já usa o `dist/` precisar mudar algo: caminhos, nomes de classe, variáveis ou a API `window.ltcoTheme`.
- O código mostrado numa receita divergir do HTML que aparece renderizado ao lado.
- O tema piscar ao carregar. O script de tema roda inline no `<head>`, antes do CSS, como hoje.
- Perder alguma garantia da v1:
  - o build reprova contraste baixo, papel ausente e token inválido sem tocar no `dist/`;
  - o axe sai limpo em light e dark;
  - os temas aninhados funcionam (cor, foco e `var(--color-*)`);
  - nenhuma página antiga sobra publicada.
- Conteúdo que só aparece com JavaScript. O Astro gera HTML estático, e o JS fica só para interações e gráficos.

## 3. O que existe hoje e para onde vai

| Hoje (v1) | O que é | Na v2 |
|---|---|---|
| `scripts/build.mjs`, `scripts/lib/*.mjs` | build do `dist/` a partir do `DESIGN.md` | `src/tokens/build.ts`, `src/tokens/lib/*.ts` |
| `scripts/lint.mjs`, `palette.mjs`, `check-contrast.mjs` | CLIs dos `npm run lint/palette/contrast` | `src/tokens/lint.ts`, `palette.ts`, `contrast.ts` |
| `scripts/build-site.mjs` | layout, menu, sumário, `<example>`, `{{icon:}}` | layout e componentes Astro (seção 6.3) |
| `site-src/layout.html` | moldura das páginas | `src/layouts/Docs.astro` |
| `site-src/pages/*.html` | as 5 páginas | `src/pages/*.astro` |
| `src/site.js` (IIFE única) | interações e gráficos | módulos em `src/scripts/*.ts` |
| `src/theme-init.js` | tema sem piscar | `src/theme-init.ts` → `dist/theme-init.js` |
| `src/base.css`, `src/site.css` | estilos | `src/styles/base.css`, `src/styles/site.css` |
| `assets/logo/` | wordmark, símbolo, ícone | `public/logo/` |
| `site/` (versionado) | site gerado | não versionado: gerado no CI |
| `scripts/snap.mjs`, `tests/ui/sections.mjs` | teste de interface | `tests/ui/*.ts` contra o site gerado |
| `tests/*.test.mjs` | 61 testes | `tests/*.test.ts` |
| `.github/workflows/pages.yml` | publica `site/` | gera com Astro e publica |

## 4. Restrições

- **Node 24.** A máquina tem a v24.13.0, e o CI usa 24. O Node 24 roda `.ts` direto (*type stripping*): já testamos `node --test` com arquivos `.ts`.
- Por isso, o TypeScript executado pelo Node usa **só sintaxe apagável**: nada de `enum`, `namespace` ou *parameter properties*, e os imports levam extensão `.ts`. O `tsconfig` liga `erasableSyntaxOnly`, `allowImportingTsExtensions`, `verbatimModuleSyntax` e `noEmit`. Os tipos são conferidos por `astro check`/`tsc --noEmit` num `npm run check`.
- **Versões de referência:** Astro 7.x, Tailwind 4.3.x via `@tailwindcss/vite` e `@lucide/astro`. O npm desta máquina tem `min-release-age`, então vale a versão mais nova que instalar.
- **Fontes:** só IBM Plex Sans e Mono, auto-hospedadas a partir de `dist/fonts/`.
- **Git:** commits sem coautor e Git flow (`feature/astro-typescript` → `develop`). Push só quando o usuário pedir.
- **Repositório privado:** o Pages exige plano pago do GitHub, como já sabemos.
- **Domínio próprio:** o site fica na raiz, então o Astro dispensa o `base`. O domínio entra em `site` no `astro.config.ts` quando o usuário informar. Com publicação pelo GitHub Actions, o arquivo `CNAME` é ignorado e não é necessário (documentação do GitHub Pages).

## 5. Abordagens consideradas

- **Astro (escolhida pelo usuário).**
  - Páginas e componentes `.astro`, com TypeScript nativo.
  - Tailwind v4 pelo plugin do Vite, recarregamento instantâneo e saída em HTML estático.
  - Há uma action oficial para o GitHub Pages.
  - Custo: o site deixa de abrir com dois cliques (`npm run dev`/`preview`) e as 5 páginas precisam ser migradas.
- **Vite puro (várias páginas HTML).** Recarrega rápido, mas repetir layout, menu e sumário exigiria plugin ou gerador próprio. Ganha pouco no problema das pastas.
- **Manter o gerador próprio e só converter para TS.** Não resolve a estrutura nem o conforto de montar HTML.

## 6. O design

### 6.1 Estrutura do repositório

```
DESIGN.md              fonte única (tokens + regras)
README.md
astro.config.ts
package.json · tsconfig.json
src/
  tokens/              build do pacote: DESIGN.md → dist/
    build.ts
    lint.ts · palette.ts · contrast.ts
    lib/               color, ramps, roles, contrast, design-file, official-cli, theme, modes, type-utilities
  theme-init.ts        → dist/theme-init.js
  styles/
    base.css           → dist/base.css
    site.css           estilos só do site
  scripts/             interações no navegador (módulos TS)
  components/          Example, Section, Ramp, Chart, Slide, ThemeToggle…
  layouts/
    Docs.astro
  pages/               index, fundamentos, componentes, dados, slides
  data/                séries dos gráficos e outras tabelas das páginas
public/
  logo/                wordmark, símbolo, ícone (download e favicon)
tests/
  *.test.ts            node:test
  ui/                  Playwright + axe contra o site gerado
  fixtures/
dist/                  pacote gerado (versionado)
site/                  site gerado pelo Astro (ignorado pelo git)
docs/superpowers/      specs e planos
.github/workflows/
```

A raiz passa a ter `src/`, `public/`, `tests/`, `dist/` e `docs/`, além de `site/` depois de um build local, que não vai para o git. Quem procura qualquer código, procura em `src/`.

### 6.2 O pacote `dist/`: contrato inalterado

- Mesmos arquivos e nomes, mesmo conteúdo.
- **Critério de aceite:** o `dist/` gerado pelo build em TS é **idêntico byte a byte** ao da v1, com duas exceções:
  - as linhas de comentário que citam o caminho do gerador (`scripts/build.mjs` → `src/tokens/build.ts`);
  - o `theme-init.js`, que agora sai compilado de TS e é validado pelos testes de comportamento que já existem (storage bloqueado, valor inválido, auto, change do sistema).
- `dist/theme-init.js` continua um **script clássico** (IIFE, sem `import`/`export`), para funcionar inline no `<head>` de qualquer projeto. Ferramenta de compilação a critério de quem constrói (seção 7).
- `dist/` continua **versionado**, para que `npm install github:leotubarao/ltco-design-system` funcione sem rodar build na instalação.

### 6.3 O site em Astro

- **Layout `Docs.astro`:**
  - head com o `theme-init` inline, antes do CSS (conteúdo de `dist/theme-init.js`), `fonts.css` e o CSS do site;
  - barra do topo com wordmark, menu das páginas (`aria-current` na atual) e seletor Auto/Light/Dark;
  - sumário lateral, `<main id="conteudo">`, rodapé e link para pular ao conteúdo;
  - mesma marcação e classes da v1.
- **Seções e sumário vêm de uma lista só.** A página declara suas seções (id e rótulo), e o layout monta o sumário a partir dela. Nada de repetir id e rótulo em dois lugares. A forma (array no frontmatter, componente `Section`, `Astro.slots`) fica com quem constrói.
- **`Example`** (substitui `<example>`):
  - mostra o HTML filho renderizado e, ao lado, o **mesmo** HTML como código, gerado do próprio conteúdo (`Astro.slots.render`);
  - o código sai sem indentação extra, escapado e com os SVGs de ícone resumidos como `<!-- Lucide: nome -->`, como na v1;
  - sem realce de sintaxe, como na v1.
- **Ícones Lucide** com traço 1.5 e `aria-hidden`. O componente de ícone precisa deixar o nome do ícone identificável no HTML (ex.: um atributo), para que o `Example` faça o resumo.
- **Interações** (seletor de tema, abas, diálogo, menu, toast, switch, copiar, replay de animações, slides com escala e grid, scroll-spy, rampas e contraste calculados, gráficos com tooltip, teclado e tabela):
  - viram módulos em `src/scripts/`;
  - cada um é importado pelo `<script>` do componente que precisa dele;
  - o Astro empacota e deduplica.
  - O comportamento é o da v1.
- **Dados dos gráficos** saem dos `<script type="application/json">` e vão para `src/data/`, chegando aos componentes como props e atributos.
- **URLs limpas:** `/fundamentos/`, `/componentes/`… (formato padrão do Astro). O site ainda não foi publicado, então não precisa de redirecionamento.
- **Saída do Astro:** `outDir: 'site'`, ignorada pelo git. O nome `dist/` fica com o pacote.
  - Pasta oculta não traria ganho: o VS Code mostra pastas com ponto do mesmo jeito, e o envio do Pages ignora arquivos ocultos.
- **Fontes no site:** o layout importa `dist/fonts.css`, e o Vite resolve e copia os arquivos de fonte.

### 6.4 Build dos tokens em TypeScript

- Mesmo pipeline da v1, na mesma ordem:
  1. lint com o CLI oficial `@google/design.md`;
  2. export `css-tailwind` + `dtcg`;
  3. checagem de papéis e contraste;
  4. gravação atômica (pasta temporária, depois troca).
- Roda com `node src/tokens/build.ts`.
- **Tipos explícitos** para o documento e os tokens: cores, tipografia, espaçamento, raios, componentes, duração, curvas e elevação. Erro de tipo reprova o `npm run check`.
- Mensagens de erro iguais às da v1, como em `light: link sobre bg = 1.26:1 (mín. 4.5)`.

### 6.5 Scripts do `package.json`

| Comando | Faz |
|---|---|
| `npm run lint` | valida o `DESIGN.md` |
| `npm run palette` | regenera as rampas |
| `npm run contrast` | confere os pares obrigatórios |
| `npm run tokens` | gera só o `dist/` a partir do `DESIGN.md` |
| `npm run build` | gera `dist/` e depois o site (`site/`) |
| `npm run dev` | servidor do Astro com recarregamento; usa o `dist/` atual, e quem mudar o `DESIGN.md` roda `npm run tokens` |
| `npm run preview` | serve o site gerado |
| `npm run check` | confere tipos (TS e `.astro`) |
| `npm test` | testes de unidade e integração (`node --test`) |
| `npm run test:ui` | Playwright + axe em light e dark, com capturas em `.snaps/` |

### 6.6 Testes e verificação

- **Os 61 testes da v1 são portados para `.ts`.** Os testes do gerador próprio (`build-site`) dão lugar a testes equivalentes do site Astro:
  - toda página gerada tem links internos e âncoras que resolvem;
  - o sumário de cada página bate com as seções;
  - o código de cada `Example` corresponde ao HTML renderizado;
  - não sobra página que não existe mais.
- **Teste de interface** contra o site gerado, servido por HTTP, com as mesmas checagens da v1:
  - seções esperadas;
  - nenhum erro no console;
  - axe WCAG 2 A/AA, excluindo só `[data-contrast-demo]`;
  - temas aninhados (cor do texto, contorno de foco e `var(--color-fg)`);
  - em light e dark.
- **Paridade:**
  - o `dist/` sai igual byte a byte (seção 6.2);
  - antes de mexer em qualquer coisa, as capturas da v1 são guardadas em `.snaps/v1/`;
  - as capturas da v2 são comparadas visualmente com elas antes do merge.
- **Verificação completa:** `npm run lint && npm run check && npm test && npm run build && npm run test:ui`.

### 6.7 Publicação

- **Workflow:**
  - dispara em push para `master` e manualmente;
  - instala, roda `npm run build` (gera `dist/` e o site) e publica `site/` com `actions/deploy-pages`;
  - pode usar a `withastro/action` ou passos equivalentes.
  - O `package-lock.json` é versionado.
- **Domínio:**
  - em Settings → Pages → Custom domain;
  - no DNS, um registro `CNAME` do subdomínio para `leotubarao.github.io`, ou registros `A`/`AAAA` para domínio raiz;
  - nada de `CNAME` no repositório.
- **README:** atualizado com a nova estrutura, os scripts e o passo a passo do domínio.

### 6.8 Ordem sugerida

1. Ferramentas TypeScript e build dos tokens portado, provando paridade do `dist/`.
2. Esqueleto do Astro com o layout e a página inicial.
3. As outras quatro páginas e os módulos de interação.
4. Testes de interface contra o site gerado.
5. Workflow, README e remoção das pastas antigas.

O plano detalha os passos.

## 7. Decisões que ficam com quem constrói

- Versões exatas e a combinação TypeScript × `@astrojs/check`. Se a versão mais nova do TS não for suportada, usa-se a anterior compatível.
- Como compilar `theme-init.ts` para um script clássico (esbuild, `typescript.transpileModule` ou equivalente).
- Como a página declara as seções (frontmatter, componente ou outro), desde que haja uma lista só.
- Divisão dos módulos em `src/scripts/`.
- Gráficos desenhados no navegador, como na v1, ou pré-renderizados em SVG no build com interações por cima. A interação, a tabela e o redimensionamento continuam iguais.
- Servidor usado no teste de interface (`astro preview` ou estático simples).

## 8. Decisões tomadas por mim (para revisão)

- Saída do Astro em `site/`, ignorada pelo git, com o site publicado gerado só no CI.
- URLs limpas (`/fundamentos/`) no lugar de `fundamentos.html`.
- `dist/` continua versionado.
- Logos em `public/logo/`.
- `node:test` mantido (sem Vitest), porque o Node 24 já roda TS: uma dependência a menos.
- Código das receitas sem realce de sintaxe, como na v1.
- Sem `base` no Astro. `site` recebe o domínio quando ele for definido.

## 9. Pontos em aberto para o usuário

- **O domínio exato** (ex.: `design.ltco.com.br`). Não bloqueia: é uma linha no `astro.config.ts` e a configuração no GitHub/DNS.
