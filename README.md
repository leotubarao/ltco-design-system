# LTCO Design System

Sistema visual da LTCO para sites, sistemas, apps, dashboards, gráficos, slides e motion — em **light e dark**, sobre **Tailwind CSS v4**, com **IBM Plex Sans** e **IBM Plex Mono**.

O arquivo [`DESIGN.md`](DESIGN.md) é a **fonte única**: os tokens ficam no YAML do topo (formato [DESIGN.md](https://github.com/google/design.md) do Google) e as regras de uso no Markdown abaixo dele. Tudo em `dist/` e `site/` é gerado a partir dele — não edite esses arquivos à mão.

## O que tem aqui

| Caminho | Conteúdo |
|---|---|
| `DESIGN.md` | tokens (cores, tipografia, espaço, raios, movimento, elevação, componentes) e regras |
| `dist/ltco.css` | entrada para Tailwind v4: importa `tailwindcss`, o tema, os modos e a base |
| `dist/fonts.css` + `dist/fonts/` | IBM Plex Sans e Mono auto-hospedadas (latin e latin-ext) |
| `dist/theme-init.js` | aplica light, dark ou auto antes da pintura e expõe `window.ltcoTheme` |
| `dist/tokens.json` | tokens no formato DTCG (Figma/Tokens Studio, slides, motion) |
| `site/` | site de documentação para o GitHub Pages (gerado de `site-src/`) |
| `assets/logo/` | wordmark e símbolo `./>` (SVG e PNG) |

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

| Comando | O que faz |
|---|---|
| `npm run lint` | valida o `DESIGN.md` com o CLI oficial (`@google/design.md`) |
| `npm run palette` | regenera as rampas de cor (OKLCH) em YAML para colar no `DESIGN.md` |
| `npm run contrast` | confere todos os pares obrigatórios de contraste (WCAG) nos 4 temas |
| `npm run build` | gera `dist/` e `site/` a partir do `DESIGN.md` (falha sem tocar no `dist/` se algo quebrar) |
| `npm run dev` | gera o site e recompila o CSS dele a cada mudança |
| `npm test` | testes de unidade e integração (`node --test`) |
| `npm run test:ui` | abre cada página do site em light e dark (Playwright), audita com axe e salva capturas em `.snaps/` |

Para o `test:ui`, instale o navegador uma vez: `npx playwright install chromium`.

## Fluxo de mudança

1. Edite o `DESIGN.md` (tokens no YAML, regras no Markdown).
2. `npm run build`
3. `npm test`
4. `npm run test:ui` e confira as capturas em `.snaps/`.
5. Versione `DESIGN.md`, `dist/` e `site/` juntos.

O build reprova par de contraste abaixo do mínimo, papel faltando em algum tema e token inválido — nesse caso o `dist/` anterior fica intacto.

## Publicar no GitHub Pages

1. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. A cada push em `master`, o workflow `.github/workflows/pages.yml` publica a pasta `site/` (sem build no CI — por isso `site/` é versionado).
3. Também dá para publicar manualmente em **Actions → GitHub Pages → Run workflow**.

> **Repositório privado:** o GitHub Pages em repositório privado exige um plano pago (GitHub Pro, Team ou Enterprise). No plano gratuito, torne o repositório público ou publique o `site/` em outro lugar.

## Git flow

- `master` — versões publicadas (é o que vai para o Pages).
- `develop` — integração.
- `feature/*` — trabalho em andamento, com merge `--no-ff` em `develop`.
- Releases saem de `develop` para `master` com tag `v<versão>`.
