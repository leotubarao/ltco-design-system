---
version: alpha
name: LTCO Design System
description: Sistema visual da LTCO — estúdio de desenvolvimento que entrega sites, sistemas e aplicativos. Tecnológico, confiante e minimalista, em light e dark.
colors:
  # Marca (independe do tema)
  primary: "#1818E8"
  on-primary: "#FFFFFF"
  # Rampas — geradas por `npm run palette` (OKLCH, âncoras oficiais fixas). Não edite à mão.
  white: "#FFFFFF"
  black: "#000000"
  electric-50: "#EFF5FF"
  electric-100: "#DAE8FF"
  electric-200: "#BCD4FF"
  electric-300: "#90B5FF"
  electric-400: "#618FFF"
  electric-500: "#2F5DFF"
  electric-600: "#1818E8"
  electric-700: "#1023B4"
  electric-800: "#0A1C8C"
  electric-900: "#071861"
  electric-950: "#040F3E"
  signal-50: "#FFFEDF"
  signal-100: "#FFFABC"
  signal-200: "#FFF589"
  signal-300: "#FCE803"
  signal-400: "#F1D000"
  signal-500: "#E1B000"
  signal-600: "#CB8A00"
  signal-700: "#A96600"
  signal-800: "#854B00"
  signal-900: "#683700"
  signal-950: "#402000"
  carbon-50: "#FAFAFD"
  carbon-100: "#F3F4F8"
  carbon-200: "#E4E4EB"
  carbon-300: "#D0D0D9"
  carbon-400: "#A0A1A9"
  carbon-500: "#73747B"
  carbon-600: "#54545C"
  carbon-700: "#3F3F47"
  carbon-800: "#2F2F37"
  carbon-850: "#27272E"
  carbon-900: "#202027"
  carbon-950: "#161619"
  red-50: "#FFF2F0"
  red-100: "#FFE0DC"
  red-200: "#FFC4BD"
  red-300: "#FF9E96"
  red-400: "#FF6F69"
  red-500: "#E94646"
  red-600: "#CC272E"
  red-700: "#A9131F"
  red-800: "#861118"
  red-900: "#691214"
  red-950: "#430F0F"
  orange-50: "#FFF3EB"
  orange-100: "#FFE4D0"
  orange-200: "#FFC9A2"
  orange-300: "#FFA567"
  orange-400: "#F97D14"
  orange-500: "#DC5E00"
  orange-600: "#B84C00"
  orange-700: "#963B00"
  orange-800: "#792C00"
  orange-900: "#622000"
  orange-950: "#401500"
  green-50: "#EEFBF0"
  green-100: "#D7F4DC"
  green-200: "#AFEABA"
  green-300: "#79DA90"
  green-400: "#32C364"
  green-500: "#00A83E"
  green-600: "#008D2E"
  green-700: "#007220"
  green-800: "#005B15"
  green-900: "#00470F"
  green-950: "#002E0C"
  cyan-50: "#E9FBFF"
  cyan-100: "#CAF4FE"
  cyan-200: "#90E9FE"
  cyan-300: "#1AD7F9"
  cyan-400: "#00BADE"
  cyan-500: "#009CBA"
  cyan-600: "#00829C"
  cyan-700: "#00687F"
  cyan-800: "#005366"
  cyan-900: "#004152"
  cyan-950: "#002B38"
  violet-50: "#F7F4FF"
  violet-100: "#EDE6FF"
  violet-200: "#DDCEFF"
  violet-300: "#C7AFFF"
  violet-400: "#AE89FF"
  violet-500: "#9568F3"
  violet-600: "#7E4ED7"
  violet-700: "#663BB3"
  violet-800: "#502E8E"
  violet-900: "#3E256E"
  violet-950: "#281946"
  pink-50: "#FFF2F9"
  pink-100: "#FFE0EF"
  pink-200: "#FFC1E1"
  pink-300: "#FF9ACE"
  pink-400: "#F46EB4"
  pink-500: "#DB479A"
  pink-600: "#BF2A82"
  pink-700: "#9D1869"
  pink-800: "#7D1453"
  pink-900: "#611340"
  pink-950: "#3E0F29"
  # Papéis semânticos por tema — referências às rampas
  # light
  light-bg: "{colors.white}"
  light-bg-subtle: "{colors.carbon-100}"
  light-surface: "{colors.white}"
  light-surface-raised: "{colors.white}"
  light-inset: "{colors.carbon-50}"
  light-fg: "{colors.carbon-900}"
  light-fg-muted: "{colors.carbon-600}"
  light-fg-subtle: "{colors.carbon-400}"
  light-border: "{colors.carbon-200}"
  light-border-strong: "{colors.carbon-500}"
  light-primary: "{colors.electric-600}"
  light-primary-hover: "{colors.electric-700}"
  light-on-primary: "{colors.white}"
  light-link: "{colors.electric-600}"
  light-fg-brand: "{colors.electric-600}"
  light-accent: "{colors.signal-300}"
  light-on-accent: "{colors.carbon-900}"
  light-ring: "{colors.electric-600}"
  light-success-fg: "{colors.green-800}"
  light-success-bg: "{colors.green-50}"
  light-success-border: "{colors.green-200}"
  light-success-solid: "{colors.green-700}"
  light-on-success: "{colors.white}"
  light-warning-fg: "{colors.orange-800}"
  light-warning-bg: "{colors.orange-50}"
  light-warning-border: "{colors.orange-200}"
  light-warning-solid: "{colors.orange-400}"
  light-on-warning: "{colors.carbon-950}"
  light-danger-fg: "{colors.red-700}"
  light-danger-bg: "{colors.red-50}"
  light-danger-border: "{colors.red-200}"
  light-danger-solid: "{colors.red-600}"
  light-on-danger: "{colors.white}"
  light-info-fg: "{colors.electric-700}"
  light-info-bg: "{colors.electric-50}"
  light-info-border: "{colors.electric-200}"
  light-info-solid: "{colors.electric-600}"
  light-on-info: "{colors.white}"
  light-chart-1: "{colors.electric-600}"
  light-chart-2: "{colors.signal-700}"
  light-chart-3: "{colors.pink-500}"
  light-chart-4: "{colors.orange-600}"
  light-chart-5: "{colors.cyan-500}"
  light-chart-6: "{colors.green-600}"
  light-chart-7: "{colors.violet-500}"
  light-chart-8: "{colors.red-500}"
  # dark
  dark-bg: "{colors.carbon-900}"
  dark-bg-subtle: "{colors.carbon-950}"
  dark-surface: "{colors.carbon-850}"
  dark-surface-raised: "{colors.carbon-800}"
  dark-inset: "{colors.carbon-950}"
  dark-fg: "{colors.carbon-100}"
  dark-fg-muted: "{colors.carbon-300}"
  dark-fg-subtle: "{colors.carbon-500}"
  dark-border: "{colors.carbon-700}"
  dark-border-strong: "{colors.carbon-500}"
  dark-primary: "{colors.electric-600}"
  dark-primary-hover: "{colors.electric-500}"
  dark-on-primary: "{colors.white}"
  dark-link: "{colors.electric-400}"
  dark-fg-brand: "{colors.electric-400}"
  dark-accent: "{colors.signal-300}"
  dark-on-accent: "{colors.carbon-900}"
  dark-ring: "{colors.electric-400}"
  dark-success-fg: "{colors.green-300}"
  dark-success-bg: "{colors.green-950}"
  dark-success-border: "{colors.green-800}"
  dark-success-solid: "{colors.green-500}"
  dark-on-success: "{colors.carbon-950}"
  dark-warning-fg: "{colors.orange-300}"
  dark-warning-bg: "{colors.orange-950}"
  dark-warning-border: "{colors.orange-800}"
  dark-warning-solid: "{colors.orange-400}"
  dark-on-warning: "{colors.carbon-950}"
  dark-danger-fg: "{colors.red-300}"
  dark-danger-bg: "{colors.red-950}"
  dark-danger-border: "{colors.red-800}"
  dark-danger-solid: "{colors.red-600}"
  dark-on-danger: "{colors.white}"
  dark-info-fg: "{colors.electric-300}"
  dark-info-bg: "{colors.electric-950}"
  dark-info-border: "{colors.electric-800}"
  dark-info-solid: "{colors.electric-600}"
  dark-on-info: "{colors.white}"
  dark-chart-1: "{colors.electric-400}"
  dark-chart-2: "{colors.signal-600}"
  dark-chart-3: "{colors.pink-500}"
  dark-chart-4: "{colors.orange-500}"
  dark-chart-5: "{colors.cyan-500}"
  dark-chart-6: "{colors.green-500}"
  dark-chart-7: "{colors.violet-500}"
  dark-chart-8: "{colors.red-500}"
  # theme-electric
  theme-electric-bg: "{colors.electric-600}"
  theme-electric-bg-subtle: "{colors.electric-700}"
  theme-electric-surface: "{colors.electric-700}"
  theme-electric-surface-raised: "{colors.electric-800}"
  theme-electric-inset: "{colors.electric-800}"
  theme-electric-fg: "{colors.white}"
  theme-electric-fg-muted: "{colors.electric-100}"
  theme-electric-fg-subtle: "{colors.electric-300}"
  theme-electric-border: "{colors.electric-500}"
  theme-electric-border-strong: "{colors.electric-200}"
  theme-electric-primary: "{colors.white}"
  theme-electric-primary-hover: "{colors.electric-50}"
  theme-electric-on-primary: "{colors.electric-600}"
  theme-electric-link: "{colors.signal-300}"
  theme-electric-fg-brand: "{colors.white}"
  theme-electric-accent: "{colors.signal-300}"
  theme-electric-on-accent: "{colors.carbon-900}"
  theme-electric-ring: "{colors.signal-300}"
  theme-electric-success-fg: "{colors.green-800}"
  theme-electric-success-bg: "{colors.green-50}"
  theme-electric-success-border: "{colors.green-200}"
  theme-electric-success-solid: "{colors.green-700}"
  theme-electric-on-success: "{colors.white}"
  theme-electric-warning-fg: "{colors.orange-800}"
  theme-electric-warning-bg: "{colors.orange-50}"
  theme-electric-warning-border: "{colors.orange-200}"
  theme-electric-warning-solid: "{colors.orange-400}"
  theme-electric-on-warning: "{colors.carbon-950}"
  theme-electric-danger-fg: "{colors.red-700}"
  theme-electric-danger-bg: "{colors.red-50}"
  theme-electric-danger-border: "{colors.red-200}"
  theme-electric-danger-solid: "{colors.red-600}"
  theme-electric-on-danger: "{colors.white}"
  theme-electric-info-fg: "{colors.electric-700}"
  theme-electric-info-bg: "{colors.electric-50}"
  theme-electric-info-border: "{colors.electric-200}"
  theme-electric-info-solid: "{colors.electric-600}"
  theme-electric-on-info: "{colors.white}"
  # theme-signal
  theme-signal-bg: "{colors.signal-300}"
  theme-signal-bg-subtle: "{colors.signal-200}"
  theme-signal-surface: "{colors.signal-200}"
  theme-signal-surface-raised: "{colors.signal-100}"
  theme-signal-inset: "{colors.signal-200}"
  theme-signal-fg: "{colors.carbon-900}"
  theme-signal-fg-muted: "{colors.carbon-700}"
  theme-signal-fg-subtle: "{colors.carbon-600}"
  theme-signal-border: "{colors.signal-500}"
  theme-signal-border-strong: "{colors.carbon-700}"
  theme-signal-primary: "{colors.carbon-900}"
  theme-signal-primary-hover: "{colors.carbon-800}"
  theme-signal-on-primary: "{colors.white}"
  theme-signal-link: "{colors.electric-600}"
  theme-signal-fg-brand: "{colors.electric-600}"
  theme-signal-accent: "{colors.electric-600}"
  theme-signal-on-accent: "{colors.white}"
  theme-signal-ring: "{colors.electric-600}"
  theme-signal-success-fg: "{colors.green-800}"
  theme-signal-success-bg: "{colors.green-50}"
  theme-signal-success-border: "{colors.green-200}"
  theme-signal-success-solid: "{colors.green-700}"
  theme-signal-on-success: "{colors.white}"
  theme-signal-warning-fg: "{colors.orange-800}"
  theme-signal-warning-bg: "{colors.orange-50}"
  theme-signal-warning-border: "{colors.orange-200}"
  theme-signal-warning-solid: "{colors.orange-400}"
  theme-signal-on-warning: "{colors.carbon-950}"
  theme-signal-danger-fg: "{colors.red-700}"
  theme-signal-danger-bg: "{colors.red-50}"
  theme-signal-danger-border: "{colors.red-200}"
  theme-signal-danger-solid: "{colors.red-600}"
  theme-signal-on-danger: "{colors.white}"
  theme-signal-info-fg: "{colors.electric-700}"
  theme-signal-info-bg: "{colors.electric-50}"
  theme-signal-info-border: "{colors.electric-200}"
  theme-signal-info-solid: "{colors.electric-600}"
  theme-signal-on-info: "{colors.white}"
---

## Overview

A LTCO é um estúdio de desenvolvimento: sites bonitos **e funcionais**, sistemas e aplicativos. Este design system é a base visual de tudo o que o estúdio produz — sites, apresentações, dashboards, motion graphics, sistemas e gráficos.

**Personalidade:** tecnológica, confiante, minimalista. A interface fala pouco e com precisão; o conteúdo e os números aparecem antes da decoração.

**Assinaturas da marca**

- O logo `ltco./>` em IBM Plex Mono 700, branco sobre o bloco **Vivid Electric Blue** de cantos retos.
- O sinal `./>` — prompt, fechamento de tag, ponto final. É a ponte entre código e design.
- A Mono como voz técnica: rótulos, números, metadados e código.
- O **glow** azul sob o bloco de marca, herdado do site original, usado com parcimônia.

**Princípios**

1. **Função antes de enfeite.** Todo elemento precisa explicar por que está na tela.
2. **Um azul, um sinal.** O azul é a marca e a ação principal; o amarelo é o sinal de destaque. Os demais matizes apoiam dados, status e ilustração.
3. **Contraste é requisito.** Texto ≥ 4.5:1 e elementos de interface ≥ 3:1 em todos os temas — o build falha se não.
4. **Light e dark são escolhidos, não invertidos.** Cada papel tem o seu valor em cada modo.
5. **Um arquivo, todas as mídias.** Este DESIGN.md gera o tema do Tailwind e o `tokens.json` (W3C DTCG) para Figma, slides e motion.

## Colors

### Cores oficiais

| Nome | Hex | Token | Papel |
|---|---|---|---|
| Vivid Electric Blue | `#1818E8` | `electric-600` | marca, ação principal, links no light |
| Carbon Night | `#202027` | `carbon-900` | texto no light, fundo de página no dark |
| Signal Yellow | `#FCE803` | `signal-300` | destaque, seleção, foco em superfícies azuis |

Neutros de apoio do esboço original: **Pure White** `#FFFFFF` (`white`), **Frost Gray** `#F3F4F8` (`carbon-100`) e **Graphite Ink** `#161619` (`carbon-950`).

### Rampas

Toda rampa tem os passos `50`–`950` (como no Tailwind). Os valores são gerados em OKLCH por `npm run palette`, com croma limitado por passo para não sair do sRGB, e as cores oficiais ficam **fixas** no passo indicado.

| Rampa | Âncoras | Uso |
|---|---|---|
| `electric` | `600 = #1818E8` | marca, ação, info, gráficos (sequencial) |
| `signal` | `300 = #FCE803` | destaque; do `500` em diante caminha para o âmbar (evita o oliva) |
| `carbon` | `100 = #F3F4F8`, `900 = #202027`, `950 = #161619` (+ passo `850`) | neutros levemente frios (matiz 285) |
| `red`, `orange`, `green`, `cyan`, `violet`, `pink` | — | status, gráficos, ilustração e motion |

**A paleta padrão do Tailwind é desligada** (`--color-*: initial`) e substituída por esta: `red-500`, `green-600` etc. continuam funcionando, com os valores da LTCO.

### Papéis semânticos

Componentes usam **papéis**, nunca passos de rampa. O mesmo papel muda de valor por tema; os utilitários são `bg-<papel>`, `text-<papel>`, `border-<papel>` (ex.: `bg-surface`, `text-fg-muted`, `border-border-strong`).

| Papel | Light | Dark |
|---|---|---|
| `bg` (página) | white | carbon-900 |
| `bg-subtle` (seções alternadas) | carbon-100 | carbon-950 |
| `surface` (cards, painéis) | white + borda | carbon-850 |
| `surface-raised` (menus, modais) | white + sombra | carbon-800 |
| `inset` (campos, código) | carbon-50 | carbon-950 |
| `fg` / `fg-muted` / `fg-subtle` | carbon-900 / 600 / 400 | carbon-100 / 300 / 500 |
| `border` / `border-strong` | carbon-200 / carbon-500 | carbon-700 / carbon-500 |
| `primary` / `primary-hover` / `on-primary` | electric-600 / 700 / white | electric-600 / 500 / white |
| `link`, `fg-brand` | electric-600 | electric-400 |
| `accent` / `on-accent` | signal-300 / carbon-900 | signal-300 / carbon-900 |
| `ring` (foco) | electric-600 | electric-400 |

`border-strong` é a borda de campos de formulário: precisa de ≥ 3:1 contra o fundo (WCAG 1.4.11), por isso usa `carbon-500` nos dois modos; `border` é a divisória decorativa.

**Status** — cada um com `-fg`, `-bg`, `-border`, `-solid` e `on-`:

| Status | Rampa | Light (fg · bg · solid) | Dark (fg · bg · solid) |
|---|---|---|---|
| `success` | green | 800 · 50 · 700 | 300 · 950 · 500 |
| `warning` | orange | 800 · 50 · 400 (texto carbon-950) | 300 · 950 · 400 (texto carbon-950) |
| `danger` | red | 700 · 50 · 600 | 300 · 950 · 600 |
| `info` | electric | 700 · 50 · 600 | 300 · 950 · 600 |

Warning é **laranja**, separado do amarelo da marca — o destaque nunca deve parecer alerta. Status sempre vem com ícone e rótulo, nunca só cor.

### Temas de superfície

Classes que redefinem todos os papéis e podem ser aninhadas — o tema mais próximo vence:

- `.light` (padrão em `:root`) e `.dark`.
- `.theme-electric` — fundo `#1818E8`, texto white, destaque e foco em signal-300; `primary` vira white com texto electric-600. É o "bloco do logo": capas, faixas de chamada, slides de abertura.
- `.theme-signal` — fundo `#FCE803`, texto carbon-900, links e destaque em electric-600; `primary` vira carbon-900 com texto white. Para seções de sinal e slides de transição.

### Combinações aprovadas

| Texto / elemento | Fundo | Contraste | Uso |
|---|---|---|---|
| white | electric-600 | 8.99:1 | logo, botões primários, `.theme-electric` |
| signal-300 | electric-600 | 7.15:1 | destaque e foco sobre azul |
| electric-100 | electric-600 | 7.27:1 | texto secundário sobre azul |
| electric-600 | white | 8.99:1 | links e marca no light |
| carbon-900 | white | 16.19:1 | texto principal no light |
| carbon-600 | white | 7.50:1 | texto secundário no light |
| carbon-900 | signal-300 | 12.86:1 | texto sobre amarelo, `on-accent` |
| electric-600 | signal-300 | 7.15:1 | links sobre amarelo |
| carbon-100 | carbon-900 | 14.73:1 | texto principal no dark |
| carbon-300 | carbon-900 | 10.57:1 | texto secundário no dark |
| electric-400 | carbon-900 | 5.30:1 | links e foco no dark |
| signal-300 | carbon-900 | 12.86:1 | destaque no dark |
| white | carbon-950 | 18.06:1 | blocos Graphite Ink |

**Proibidos:** signal-300 como texto, ícone ou linha sobre fundo claro (1.26:1); electric-600 como texto ou foco sobre fundo escuro (1.80:1) — no dark ele só aparece como **preenchimento** com texto white.

### Dados e gráficos

**Categórica** — 8 posições em ordem fixa, nunca recicladas (uma 9ª série vira "Outros" ou small multiples). Ordem escolhida por enumeração no validador da skill *dataviz* (maior separação mínima entre vizinhos para daltonismo), com `electric` fixo em 1º e `signal` em 2º:

| # | Matiz | Light | Dark |
|---|---|---|---|
| 1 | electric | electric-600 `#1818E8` | electric-400 `#618FFF` |
| 2 | signal | signal-700 `#A96600` | signal-600 `#CB8A00` |
| 3 | pink | pink-500 `#DB479A` | pink-500 `#DB479A` |
| 4 | orange | orange-600 `#B84C00` | orange-500 `#DC5E00` |
| 5 | cyan | cyan-500 `#009CBA` | cyan-500 `#009CBA` |
| 6 | green | green-600 `#008D2E` | green-500 `#00A83E` |
| 7 | violet | violet-500 `#9568F3` | violet-500 `#9568F3` |
| 8 | red | red-500 `#E94646` | red-500 `#E94646` |

Resultado do validador (`validate_palette.js`, 2026-12-14): **todas as checagens passam** nos dois modos — faixa de luminosidade, croma ≥ 0.10, contraste ≥ 3:1 contra `bg`, separação para daltonismo (pior vizinho ΔE 14.9 no light e 15.3 no dark; meta 8) e piso de visão normal (18.8 light / 17.9 dark; mínimo 15). O amarelo puro `#FCE803` **não** entra como série: é claro demais para a faixa de luminosidade em ambos os modos e sumiria sobre fundo branco.

**Sequencial** (magnitude) — uma rampa só, claro → escuro: `electric-100` … `electric-800` no light; no dark a âncora inverte (`electric-800` … `electric-200`).

**Divergente** (polaridade) — dois braços e um meio neutro: `electric-700 · electric-500 · electric-300 · carbon-200 · orange-300 · orange-500 · orange-700` (no dark, meio em `carbon-700`). Azul × laranja é seguro para daltônicos.

**Estilo:** grade em `border`, eixos e rótulos em Plex Mono `label-sm` com `fg-muted`, números tabulares, linhas de 2px, legenda sempre que houver ≥ 2 séries. Texto nunca usa a cor da série.

### Light/dark em uso

- O modo é a classe `.dark` no `<html>`; o Tailwind usa `@custom-variant dark (&:where(.dark, .dark *));`.
- `dist/theme-init.js` vai no `<head>`, antes do CSS, e expõe `window.ltcoTheme` com três modos: `auto` (segue o sistema), `light` e `dark`. A escolha fica em `localStorage` (`ltco-theme`).
- Opcional — comportamento por horário do site original (escuro das 19h às 5h), no lugar do `auto`:

```html
<script>
  (function () {
    var h = new Date().getHours();
    document.documentElement.classList.toggle('dark', h >= 19 || h < 5);
  })();
</script>
```
