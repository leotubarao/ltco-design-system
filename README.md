# LTCO Design System

Sistema visual da LTCO para sites, sistemas, apps, dashboards, gráficos, slides e motion — em **light e dark**, sobre **Tailwind CSS v4**, com **IBM Plex Sans** e **IBM Plex Mono**.

O arquivo [`DESIGN.md`](DESIGN.md) é a **fonte única**: os tokens ficam no YAML do topo (formato [DESIGN.md](https://github.com/google/design.md) do Google) e as regras de uso no Markdown abaixo dele. O pacote `dist/` e o site de documentação são gerados a partir dele — não edite `dist/` à mão.

## Estrutura

Todo o código está em `src/`, em TypeScript. O site de documentação é feito com [Astro](https://astro.build).

```
DESIGN.md              fonte única (tokens + regras)
astro.config.ts        configuração do site (saída em site/)
src/
  tokens/              build do pacote: DESIGN.md → dist/ (lint, palette, contrast, build)
  theme-init.ts        → dist/theme-init.js
  styles/              base.css (→ dist/base.css) e site.css (só do site)
  layouts/             Docs.astro: topo, menu, sumário e rodapé
  pages/               index, fundamentos, componentes, dados, slides (+ /ltco/ para download)
  components/          Example, Icon, Chart
  scripts/             interações no navegador (tema, abas, diálogo, gráficos, slides…)
  data/                séries dos gráficos
public/logo/           wordmark e símbolo ./> (SVG e PNG)
tests/                 node:test (*.test.ts) e ui/ (Playwright + axe contra o site gerado)
dist/                  pacote gerado e versionado (é o que outros projetos consomem)
site/                  site gerado pelo Astro (fora do git; o CI gera e publica)
```

| No pacote `dist/` | Conteúdo |
|---|---|
| `ltco.css` | entrada para Tailwind v4: importa `tailwindcss`, o tema, os modos e a base |
| `fonts.css` + `fonts/` | IBM Plex Sans e Mono auto-hospedadas (latin e latin-ext) |
| `theme-init.js` | aplica light, dark ou auto antes da pintura e expõe `window.ltcoTheme` |
| `tokens.json` | tokens no formato DTCG (Figma/Tokens Studio, slides, motion) |

## Como consumir

### Tailwind v4

Copie `dist/` para o projeto (ou instale o repositório como dependência, abaixo) e, no CSS de entrada:

```css
@import "./ltco/ltco.css";
@source "./src";
```

No `<head>`, antes do CSS:

```html
<script src="/ltco/theme-init.js"></script>
<link rel="stylesheet" href="/ltco/fonts.css">
<link rel="stylesheet" href="/app.css">
```

As fontes ficam num arquivo próprio porque o CLI do Tailwind não reescreve os caminhos de `url()` de arquivos importados.

Use **papéis**, não cores cruas — o mesmo HTML funciona nos dois modos e nas superfícies de marca:

```html
<article class="rounded-lg border border-border bg-surface p-6">
  <p class="type-overline text-fg-muted">Projeto</p>
  <h2 class="type-title-lg">Portal do cliente</h2>
</article>

<section class="theme-electric p-12">…</section> <!-- fundo azul -->
<section class="theme-signal p-12">…</section>   <!-- fundo amarelo -->
```

- Modo escuro: classe `.dark` no `<html>` (o `theme-init.js` cuida disso); variante `dark:` disponível.
- Tema: `ltcoTheme.set('auto' | 'light' | 'dark')`, `ltcoTheme.get()`, `ltcoTheme.resolved()`.
- Tipografia: utilitários compostos `type-display-xl`, `type-body-md`, `type-data-lg`, `type-slide-title`…
- Gráficos: `stroke-chart-1` … `stroke-chart-8` (e `fill-`/`bg-`), na ordem fixa.
- CSS próprio: `var(--color-surface)`, `var(--color-fg)`… seguem o tema mais próximo, inclusive dentro de `.theme-electric`, `.theme-signal` ou de um bloco `.dark`.

### Como dependência git

```bash
npm install github:leotubarao/ltco-design-system
```

```css
@import "@ltco/design-system/dist/ltco.css";
```

- O `fonts.css` usa caminhos relativos para `fonts/`: sirva a pasta `node_modules/@ltco/design-system/dist/` como estática (ou copie `fonts.css` + `fonts/` para o `public/` do projeto) e aponte o `<link>` para ela. Com Vite ou PostCSS, `@import "@ltco/design-system/dist/fonts.css";` também funciona, porque eles reescrevem os `url()`.
- Enquanto o repositório for privado, o `npm install` precisa de acesso a ele (chave SSH ou token do GitHub configurado na máquina ou no CI).

### Tokens para outras ferramentas

`dist/tokens.json` segue o formato DTCG: importe no **Tokens Studio** (Figma), use nos slides ou em ferramentas de motion. Durações e curvas estão nos grupos `duration` e `cubicBezier`.

## Scripts

Requer Node 24 (roda os `.ts` direto, sem compilar).

| Comando | O que faz |
|---|---|
| `npm run lint` | valida o `DESIGN.md` com o CLI oficial (`@google/design.md`) |
| `npm run palette` | regenera as rampas de cor (OKLCH) em YAML para colar no `DESIGN.md` |
| `npm run contrast` | confere todos os pares obrigatórios de contraste (WCAG) nos 4 temas |
| `npm run tokens` | gera só o `dist/` a partir do `DESIGN.md` (falha sem tocar no `dist/` se algo quebrar) |
| `npm run build` | gera o `dist/` e depois o site em `site/` |
| `npm run dev` | servidor do Astro com recarregamento, em `http://localhost:4321/ltco-design-system/`; usa o `dist/` atual — mudou o `DESIGN.md`, rode `npm run tokens` |
| `npm run preview` | serve o site gerado em `site/`, no mesmo caminho |
| `npm run check` | confere os tipos (TypeScript e `.astro`) |
| `npm test` | testes de unidade e integração (`node --test`) |
| `npm run test:ui` | abre cada página do site gerado em light e dark (Playwright), audita com axe, testa as interações e salva capturas em `.snaps/` |

Para o `test:ui`, instale o navegador uma vez: `npx playwright install chromium`.

## Fluxo de mudança

1. Edite o `DESIGN.md` (tokens no YAML, regras no Markdown).
2. `npm run tokens`
3. `npm test`
4. `npm run build`
5. `npm run test:ui` e confira as capturas em `.snaps/`.
6. Versione `DESIGN.md` e `dist/` juntos. O `site/` não vai para o git: o CI gera de novo.

O build reprova par de contraste abaixo do mínimo, papel faltando em algum tema e token inválido — nesse caso o `dist/` anterior fica intacto.

## Publicar no GitHub Pages

O site fica em **https://leotubarao.github.io/ltco-design-system/**. O endereço e o caminho estão em `src/lib/site.ts` (`SITE` e `BASE`), usados pelo `astro.config.ts`; nas páginas, todo link interno passa por `url()`, que acrescenta o caminho — `href={url('/fundamentos/')}`, nunca `href="/fundamentos/"`. O código dos exemplos mostra os caminhos sem o prefixo (`/logo/…`), como um projeto consumidor escreveria.

1. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. A cada push em `master`, o workflow `.github/workflows/pages.yml` roda `npm ci` e `npm run build` e publica a pasta `site/`.
3. Também dá para publicar manualmente em **Actions → GitHub Pages → Run workflow**.

### Se um dia mudar para domínio próprio

1. Em `src/lib/site.ts`, troque `SITE` pelo endereço (ex.: `https://design.ltco.com.br`) e deixe `BASE = ''` — o site passa a ficar na raiz do domínio.
2. Em **Settings → Pages → Custom domain**, informe o domínio e ative **Enforce HTTPS** quando o certificado sair.
3. No DNS: para um subdomínio, um registro `CNAME` apontando para `leotubarao.github.io`; para o domínio raiz, os registros `A`/`AAAA` do GitHub Pages. Não é preciso arquivo `CNAME` no repositório.

> **Repositório privado:** o GitHub Pages em repositório privado exige um plano pago (GitHub Pro, Team ou Enterprise). No plano gratuito, torne o repositório público ou publique o `site/` em outro lugar.

## Git flow

- `master` — versões publicadas (é o que vai para o Pages).
- `develop` — integração.
- `feature/*` — trabalho em andamento, com merge `--no-ff` em `develop`.
- Releases saem de `develop` para `master` com tag `v<versão>`.
