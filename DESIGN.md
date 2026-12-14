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
typography:
  display-2xl: { fontFamily: IBM Plex Sans, fontSize: 6rem, fontWeight: 600, lineHeight: 6.5rem, letterSpacing: -0.03em }
  display-xl: { fontFamily: IBM Plex Sans, fontSize: 4.5rem, fontWeight: 600, lineHeight: 5rem, letterSpacing: -0.03em }
  display-lg: { fontFamily: IBM Plex Sans, fontSize: 3.75rem, fontWeight: 600, lineHeight: 4.25rem, letterSpacing: -0.025em }
  display-mono: { fontFamily: IBM Plex Mono, fontSize: 3.75rem, fontWeight: 700, lineHeight: 4.25rem, letterSpacing: -0.02em }
  headline-lg: { fontFamily: IBM Plex Sans, fontSize: 3rem, fontWeight: 600, lineHeight: 3.5rem, letterSpacing: -0.02em }
  headline-md: { fontFamily: IBM Plex Sans, fontSize: 2.25rem, fontWeight: 600, lineHeight: 2.75rem, letterSpacing: -0.02em }
  headline-sm: { fontFamily: IBM Plex Sans, fontSize: 1.875rem, fontWeight: 600, lineHeight: 2.375rem, letterSpacing: -0.015em }
  title-lg: { fontFamily: IBM Plex Sans, fontSize: 1.5rem, fontWeight: 600, lineHeight: 2rem, letterSpacing: -0.01em }
  title-md: { fontFamily: IBM Plex Sans, fontSize: 1.25rem, fontWeight: 600, lineHeight: 1.75rem, letterSpacing: -0.01em }
  body-lg: { fontFamily: IBM Plex Sans, fontSize: 1.125rem, fontWeight: 400, lineHeight: 1.75rem, letterSpacing: 0em }
  body-md: { fontFamily: IBM Plex Sans, fontSize: 1rem, fontWeight: 400, lineHeight: 1.5rem, letterSpacing: 0em }
  body-sm: { fontFamily: IBM Plex Sans, fontSize: 0.875rem, fontWeight: 400, lineHeight: 1.25rem, letterSpacing: 0em }
  label-md: { fontFamily: IBM Plex Sans, fontSize: 0.875rem, fontWeight: 500, lineHeight: 1.25rem, letterSpacing: 0em }
  label-sm: { fontFamily: IBM Plex Sans, fontSize: 0.75rem, fontWeight: 500, lineHeight: 1rem, letterSpacing: 0.01em }
  overline: { fontFamily: IBM Plex Mono, fontSize: 0.75rem, fontWeight: 500, lineHeight: 1rem, letterSpacing: 0.08em }
  code: { fontFamily: IBM Plex Mono, fontSize: 0.875rem, fontWeight: 400, lineHeight: 1.375rem, letterSpacing: 0em }
  data-xl: { fontFamily: IBM Plex Mono, fontSize: 3rem, fontWeight: 500, lineHeight: 3.25rem, letterSpacing: -0.02em, fontFeature: '"tnum"' }
  data-lg: { fontFamily: IBM Plex Mono, fontSize: 1.875rem, fontWeight: 500, lineHeight: 2.25rem, letterSpacing: -0.01em, fontFeature: '"tnum"' }
  data-md: { fontFamily: IBM Plex Mono, fontSize: 1.25rem, fontWeight: 500, lineHeight: 1.75rem, letterSpacing: 0em, fontFeature: '"tnum"' }
  slide-title: { fontFamily: IBM Plex Sans, fontSize: 6rem, fontWeight: 600, lineHeight: 6.5rem, letterSpacing: -0.03em }
  slide-heading: { fontFamily: IBM Plex Sans, fontSize: 4rem, fontWeight: 600, lineHeight: 4.5rem, letterSpacing: -0.02em }
  slide-body: { fontFamily: IBM Plex Sans, fontSize: 2rem, fontWeight: 400, lineHeight: 2.75rem, letterSpacing: 0em }
  slide-caption: { fontFamily: IBM Plex Sans, fontSize: 1.5rem, fontWeight: 400, lineHeight: 2rem, letterSpacing: 0em }
rounded:
  none: 0px
  xs: 2px
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
  2xl: 16px
  full: 9999px
spacing:
  gutter-mobile: 16px
  gutter: 24px
  section-sm: 64px
  section-md: 96px
  section-lg: 128px
  stack-xs: 8px
  stack-sm: 16px
  stack-md: 24px
  stack-lg: 40px
  stack-xl: 64px
  container-text: 720px
  container-content: 1280px
  container-wide: 1440px
  sidebar: 256px
  sidebar-collapsed: 64px
  topbar: 56px
  slide-margin-x: 96px
  slide-margin-y: 80px
  slide-gutter: 32px
# Chaves próprias da LTCO (o CLI 0.4.0 ignora; o build lê): duration, easing, motion, elevation
duration:
  instant: 80ms
  fast: 150ms
  base: 240ms
  slow: 400ms
  slower: 640ms
  cursor-blink: 530ms
easing:
  standard: cubic-bezier(0.2, 0, 0, 1)
  enter: cubic-bezier(0, 0, 0, 1)
  exit: cubic-bezier(0.3, 0, 1, 1)
  emphasized: cubic-bezier(0.2, 0, 0, 1.2)
motion:
  state-change: { duration: "{duration.fast}", delay: 0ms, timingFunction: "{easing.standard}" }
  surface-enter: { duration: "{duration.base}", delay: 0ms, timingFunction: "{easing.enter}" }
  surface-exit: { duration: "{duration.fast}", delay: 0ms, timingFunction: "{easing.exit}" }
  page-transition: { duration: "{duration.slow}", delay: 0ms, timingFunction: "{easing.standard}" }
elevation:
  glow: 0 15px 26px -6px rgb(24 24 232 / 0.45)
  light-shadow-xs: 0 1px 2px rgb(22 22 25 / 0.06)
  light-shadow-sm: 0 1px 3px rgb(22 22 25 / 0.08), 0 1px 2px rgb(22 22 25 / 0.04)
  light-shadow-md: 0 4px 12px -2px rgb(22 22 25 / 0.10), 0 2px 4px -2px rgb(22 22 25 / 0.06)
  light-shadow-lg: 0 16px 32px -8px rgb(22 22 25 / 0.16), 0 4px 8px -4px rgb(22 22 25 / 0.08)
  dark-shadow-xs: 0 1px 2px rgb(22 22 25 / 0.50)
  dark-shadow-sm: 0 1px 3px rgb(22 22 25 / 0.60), 0 1px 2px rgb(22 22 25 / 0.40)
  dark-shadow-md: 0 4px 12px -2px rgb(22 22 25 / 0.70), 0 2px 4px -2px rgb(22 22 25 / 0.50)
  dark-shadow-lg: 0 16px 32px -8px rgb(22 22 25 / 0.80), 0 4px 8px -4px rgb(22 22 25 / 0.60)
components:
  button-primary: { backgroundColor: "{colors.light-primary}", textColor: "{colors.light-on-primary}", typography: "{typography.label-md}", rounded: "{rounded.md}", height: 40px, padding: 16px }
  button-primary-hover: { backgroundColor: "{colors.light-primary-hover}", textColor: "{colors.light-on-primary}" }
  button-secondary: { backgroundColor: "{colors.light-bg-subtle}", textColor: "{colors.light-fg}", typography: "{typography.label-md}", rounded: "{rounded.md}", height: 40px, padding: 16px }
  button-outline: { backgroundColor: "{colors.light-bg}", textColor: "{colors.light-fg}", typography: "{typography.label-md}", rounded: "{rounded.md}", height: 40px, padding: 16px }
  button-ghost: { backgroundColor: "{colors.light-bg}", textColor: "{colors.light-fg-brand}", typography: "{typography.label-md}", rounded: "{rounded.md}", height: 40px, padding: 12px }
  button-accent: { backgroundColor: "{colors.light-accent}", textColor: "{colors.light-on-accent}", typography: "{typography.label-md}", rounded: "{rounded.md}", height: 40px, padding: 16px }
  button-danger: { backgroundColor: "{colors.light-danger-solid}", textColor: "{colors.light-on-danger}", typography: "{typography.label-md}", rounded: "{rounded.md}", height: 40px, padding: 16px }
  button-sm: { typography: "{typography.label-sm}", height: 32px, padding: 12px }
  button-lg: { typography: "{typography.body-md}", height: 48px, padding: 20px }
  input: { backgroundColor: "{colors.light-bg}", textColor: "{colors.light-fg}", typography: "{typography.body-md}", rounded: "{rounded.md}", height: 40px, padding: 12px }
  input-error: { backgroundColor: "{colors.light-bg}", textColor: "{colors.light-danger-fg}" }
  checkbox: { backgroundColor: "{colors.light-primary}", textColor: "{colors.light-on-primary}", rounded: "{rounded.sm}", size: 18px }
  switch: { backgroundColor: "{colors.light-primary}", textColor: "{colors.light-on-primary}", rounded: "{rounded.full}", width: 36px, height: 20px }
  badge: { backgroundColor: "{colors.light-bg-subtle}", textColor: "{colors.light-fg}", typography: "{typography.label-sm}", rounded: "{rounded.full}", height: 22px, padding: 8px }
  alert-success: { backgroundColor: "{colors.light-success-bg}", textColor: "{colors.light-success-fg}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px }
  alert-warning: { backgroundColor: "{colors.light-warning-bg}", textColor: "{colors.light-warning-fg}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px }
  alert-danger: { backgroundColor: "{colors.light-danger-bg}", textColor: "{colors.light-danger-fg}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px }
  alert-info: { backgroundColor: "{colors.light-info-bg}", textColor: "{colors.light-info-fg}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px }
  toast: { backgroundColor: "{colors.light-surface-raised}", textColor: "{colors.light-fg}", typography: "{typography.body-sm}", rounded: "{rounded.xl}", padding: 16px, width: 360px }
  card: { backgroundColor: "{colors.light-surface}", textColor: "{colors.light-fg}", rounded: "{rounded.lg}", padding: 24px }
  tabs: { backgroundColor: "{colors.light-bg}", textColor: "{colors.light-fg-muted}", typography: "{typography.label-md}", height: 40px }
  nav-top: { backgroundColor: "{colors.light-bg}", textColor: "{colors.light-fg}", typography: "{typography.label-md}", height: 56px }
  nav-sidebar: { backgroundColor: "{colors.light-bg-subtle}", textColor: "{colors.light-fg-muted}", typography: "{typography.label-md}", width: 256px }
  table-header: { backgroundColor: "{colors.light-bg-subtle}", textColor: "{colors.light-fg-muted}", typography: "{typography.label-sm}", height: 40px, padding: 12px }
  table-row: { backgroundColor: "{colors.light-surface}", textColor: "{colors.light-fg}", typography: "{typography.body-sm}", height: 48px, padding: 12px }
  dialog: { backgroundColor: "{colors.light-surface-raised}", textColor: "{colors.light-fg}", rounded: "{rounded.xl}", padding: 24px, width: 480px }
  menu: { backgroundColor: "{colors.light-surface-raised}", textColor: "{colors.light-fg}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 4px }
  tooltip: { backgroundColor: "{colors.light-fg}", textColor: "{colors.light-bg}", typography: "{typography.label-sm}", rounded: "{rounded.sm}", padding: 8px }
  avatar: { backgroundColor: "{colors.light-primary}", textColor: "{colors.light-on-primary}", typography: "{typography.label-md}", rounded: "{rounded.full}", size: 40px }
  kpi: { backgroundColor: "{colors.light-surface}", textColor: "{colors.light-fg}", typography: "{typography.data-lg}", rounded: "{rounded.lg}", padding: 24px }
  code-block: { backgroundColor: "{colors.light-inset}", textColor: "{colors.light-fg}", typography: "{typography.code}", rounded: "{rounded.lg}", padding: 16px }
  slide: { backgroundColor: "{colors.theme-electric-bg}", textColor: "{colors.theme-electric-fg}", typography: "{typography.slide-title}", rounded: "{rounded.none}", width: 1920px, height: 1080px }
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

## Typography

Duas famílias, nenhuma outra: **IBM Plex Sans** e **IBM Plex Mono** (licença OFL, auto-hospedadas em `dist/fonts/`, subsets latin e latin-ext). As regras `@font-face` ficam em `dist/fonts.css`, carregado à parte (`<link>` ou import do bundler) para que o caminho das fontes funcione em qualquer projeto.

| Família | Pesos | Papel |
|---|---|---|
| `font-sans` — IBM Plex Sans | 400, 400 itálico, 500, 600, 700 | tudo o que se lê: títulos, texto, interface |
| `font-mono` — IBM Plex Mono | 400, 500, 600, 700 | a assinatura técnica: eyebrows, rótulos de dados, números de KPI, código, metadados (datas, tags, versões) e frases de impacto ocasionais que ecoam o logo |

Cada token vira um utilitário composto `type-<token>` (família, tamanho, entrelinha, tracking e peso de uma vez). A escala padrão do Tailwind (`text-xs` … `text-9xl`) continua disponível, mas os papéis abaixo são o caminho recomendado.

| Grupo | Tokens (tamanho / entrelinha) | Família e peso |
|---|---|---|
| Display | `display-2xl` 96/104 · `display-xl` 72/80 · `display-lg` 60/68 | Sans 600, tracking −0.03 a −0.025em |
| Display mono | `display-mono` 60/68 | Mono 700 — uso raro, para frases que ecoam o `ltco./>` |
| Headline | `headline-lg` 48/56 · `headline-md` 36/44 · `headline-sm` 30/38 | Sans 600, tracking negativo |
| Title | `title-lg` 24/32 · `title-md` 20/28 | Sans 600 |
| Body | `body-lg` 18/28 · `body-md` 16/24 · `body-sm` 14/20 | Sans 400 |
| Label | `label-md` 14/20 · `label-sm` 12/16 | Sans 500 |
| Overline | `overline` 12/16 | Mono 500, caixa alta, tracking +0.08em |
| Code | `code` 14/22 | Mono 400 |
| Data | `data-xl` 48/52 · `data-lg` 30/36 · `data-md` 20/28 | Mono 500, números tabulares (`tnum`) |
| Slides (1920×1080) | `slide-title` 96 · `slide-heading` 64 · `slide-body` 32 · `slide-caption` 24 | Sans 600 / 400 |

**Regras**

- Um título por bloco; no máximo três tamanhos de texto por tela.
- Números que se comparam (tabelas, KPIs, eixos) sempre com `tnum` — use `type-data-*` ou `tabular-nums`.
- Mono nunca em parágrafos longos.
- Texto corrido com largura máxima de `max-w-text` (720px, ~70 caracteres).

## Layout

**Base de espaçamento:** a do Tailwind, `--spacing: 0.25rem` (4px). A escala numérica (`p-4`, `gap-6`…) não é redefinida; o YAML guarda só espaçamentos semânticos, disponíveis como utilitários (`p-gutter`, `py-section-md`, `gap-stack-sm`).

| Token | Valor | Uso |
|---|---|---|
| `gutter-mobile` / `gutter` | 16 / 24px | margens laterais e espaço entre colunas |
| `section-sm` / `section-md` / `section-lg` | 64 / 96 / 128px | respiro vertical entre seções |
| `stack-xs` … `stack-xl` | 8 · 16 · 24 · 40 · 64px | ritmo vertical dentro de um bloco |

**Containers:** `max-w-text` 720px · `max-w-content` 1280px · `max-w-wide` 1440px (o nome `prose` fica livre porque `max-w-prose` é um utilitário fixo do Tailwind). **Breakpoints:** os padrões do Tailwind (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536).

**Grid:** 12 colunas; gutter 16px até `md`, 24px a partir de `lg`.

**Formatos**

| Formato | Medidas |
|---|---|
| Dashboard | sidebar 256px (64px recolhida), topbar 56px, conteúdo em grid de 12 colunas |
| Slide | 1920×1080, margens 96px (horizontal) / 80px (vertical), 12 colunas com gutter 32px |
| Social / motion | 1080×1080, 1080×1350 e 1080×1920; área segura de 96px nas bordas e 240px no topo e na base do 1080×1920 |

## Elevation & Depth

**Borda antes de sombra.** A hierarquia vem primeiro da superfície (`bg` → `surface` → `surface-raised`) e da borda `border`; a sombra entra só quando algo flutua sobre o conteúdo.

| Token | Uso |
|---|---|
| `shadow-xs` | botões e campos em repouso, quando precisam de relevo |
| `shadow-sm` | cards interativos no hover |
| `shadow-md` | menus, dropdowns, tooltips |
| `shadow-lg` | modais e toasts |
| `shadow-glow` | **assinatura** — `0 15px 26px -6px rgb(24 24 232 / .45)`, o brilho do site original |

As sombras usam a cor do Graphite Ink; no dark o alfa é maior, mas a profundidade vem principalmente da superfície mais clara. O **glow** é reservado ao bloco de marca e, no máximo, a um CTA de destaque por tela.

## Shapes

Meio-termo entre o logo de cantos retos e o esboço arredondado: **controles levemente arredondados, blocos de marca retos.**

| Token | Valor | Uso |
|---|---|---|
| `rounded-none` | 0 | logo, blocos de marca, faixas de slide |
| `rounded-xs` | 2px | tags pequenas, marcações |
| `rounded-sm` | 4px | checkbox, tooltip |
| `rounded-md` | 6px | **botões e campos (padrão)** |
| `rounded-lg` | 8px | cards, menus |
| `rounded-xl` | 12px | modais, cards grandes |
| `rounded-2xl` | 16px | painéis de destaque |
| `rounded-full` | 9999px | pills, avatares, switch |

Não misture cantos retos e arredondados no mesmo componente; um bloco de marca reto pode conviver com cards arredondados na mesma tela.

## Motion & Micro-interaction

Movimento explica mudança de estado — nunca decora. Durações curtas, curvas que desaceleram no fim.

| Token | Valor |
|---|---|
| `duration-instant` / `fast` / `base` / `slow` / `slower` | 80 / 150 / 240 / 400 / 640ms |
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `ease-enter` | `cubic-bezier(0, 0, 0, 1)` |
| `ease-exit` | `cubic-bezier(0.3, 0, 1, 1)` |
| `ease-emphasized` | `cubic-bezier(0.2, 0, 0, 1.2)` — snap leve |

**Papéis:** `state-change` (hover, toggle; fast + standard) · `surface-enter` (menus, modais, toasts entrando; base + enter) · `surface-exit` (saindo; fast + exit) · `page-transition` (troca de página ou slide; slow + standard).

**Motion graphics** — equivalência em frames:

| Duração | 30 fps | 60 fps |
|---|---|---|
| 80ms | 2 | 5 |
| 150ms | 5 | 9 |
| 240ms | 7 | 14 |
| 400ms | 12 | 24 |
| 530ms (cursor) | 16 | 32 |
| 640ms | 19 | 38 |

**Movimentos de marca**

- *Type-on:* texto em Plex Mono surgindo caractere a caractere (≈ 40ms por caractere), com cursor `▍` piscando a cada 530ms.
- *Entrada do `./>`:* o ponto aparece, a barra desliza da esquerda e o `>` encaixa com `ease-emphasized`.
- *Bloco de marca:* o retângulo azul cresce da esquerda (`ease-enter`), o texto entra em seguida.

**Acessibilidade:** com `prefers-reduced-motion: reduce`, animações e transições são zeradas pelo CSS base; movimentos de marca viram corte seco ou fade de 80ms.

## Voice & Content Strategy

- **Português direto.** Frases curtas, voz ativa, sem jargão — técnico quando precisa, nunca para impressionar.
- **Números concretos em vez de adjetivos.** "Carrega em 0,8s" vence "ultrarrápido".
- **Verbo no botão.** "Enviar proposta", "Ver projeto" — nunca "Clique aqui" ou "Saiba mais" sozinho.
- **Mono para metadados.** Datas, versões, stack e categorias aparecem em `overline` ou `label-sm font-mono`.
- **Erros que ajudam.** Diga o que aconteceu e o que fazer: "O e-mail precisa de um @. Ex.: nome@empresa.com".
- **Sem promessas vagas.** Nada de "soluções inovadoras" ou "experiências incríveis"; mostre o trabalho.

## Components

Os tokens de `components` descrevem o tema light: cada referência `light-<papel>` vira o papel equivalente no tema ativo (`bg-<papel>`, `text-<papel>`…), então o mesmo HTML funciona em light, dark, `.theme-electric` e `.theme-signal`. As receitas completas (HTML + classes Tailwind) estão no site de documentação. Ícones: **Lucide**, traço 1.5, 16–20px em controles.

Todo componente interativo tem os estados **hover** (`state-change`), **focus-visible** (contorno de 2px em `ring`, offset de 2px), **disabled** (opacidade 50%, sem hover, `cursor-not-allowed`) e, quando couber, **loading** e **erro**.

**Ação**

- **Botão** — altura 40px (`button-sm` 32px, `button-lg` 48px), `rounded-md`, `type-label-md`. Variantes: `primary` (uma por tela, a ação principal), `secondary` (`bg-subtle`), `outline` (`border-strong`), `ghost` (texto `fg-brand`, sem fundo), `accent` (amarelo — destaque pontual, nunca ação destrutiva) e `danger`. Só ícone: quadrado com `aria-label`. Loading: spinner no lugar do ícone, largura mantida, `aria-busy="true"`.
- **Link** — `text-link`, sublinhado no hover e sempre em texto corrido.

**Formulário**

- **Field** — label (`type-label-md`) acima do campo; ajuda em `type-body-sm text-fg-muted` abaixo; erro em `text-danger-fg` com ícone, ligado por `aria-describedby`.
- **Input / textarea / select** — fundo `bg`, borda `border-strong`, `rounded-md`, altura 40px; foco troca a borda por `ring`; erro troca por `danger-solid`.
- **Checkbox / radio** — 18px, marcado em `primary`. **Switch** — 36×20px, `role="switch"`, trilho `border-strong` → `primary`.

**Feedback**

- **Badge / tag** — pill `type-label-sm`; status usa `-bg`/`-fg` e sempre traz texto. Tags de metadados podem usar `font-mono`.
- **Alert / callout** — `rounded-lg`, fundo `-bg`, borda `-border`, título e texto em `-fg`, ícone do status.
- **Toast** — `surface-raised` + `shadow-lg`, 360px, canto inferior direito, entra com `surface-enter`; some sozinho em 5s, exceto erros.
- **Progress, skeleton e empty state** — progress em `primary` sobre `bg-subtle`; skeleton em `bg-subtle` com pulso (desligado em reduced-motion); empty state com ícone, título, uma frase e uma ação.

**Estrutura e navegação**

- **Card** — `surface`, borda `border`, `rounded-lg`, padding 24px; interativo ganha `shadow-sm` no hover.
- **Tabs** — sublinhado de 2px em `primary` na aba ativa; `role="tablist"`, setas navegam.
- **Top nav** — 56px, `bg` com borda inferior; item ativo em `fg`, demais em `fg-muted`. **Sidebar** — 256px (64px recolhida), `bg-subtle`; item ativo com fundo `surface` e barra de 2px em `primary`.
- **Breadcrumb e paginação** — `type-label-md`, separador `/` em Mono.
- **Tabela** — cabeçalho `bg-subtle` com `type-label-sm` Mono em caixa alta; linhas de 48px com divisória `border`; números alinhados à direita com `tabular-nums`.
- **Dialog** — `<dialog>` nativo, `surface-raised`, `rounded-xl`, `shadow-lg`, 480px; fecha com Esc e devolve o foco. **Menu** — `surface-raised`, `rounded-lg`, `shadow-md`, `aria-expanded` no gatilho. **Tooltip** — invertido (`fg` como fundo), `type-label-sm`, aparece após 400ms.
- **Avatar** — circular, iniciais em `type-label-md` sobre `primary`, ou foto.

**Dados e mídia**

- **KPI** — rótulo `overline`, valor `type-data-lg` (ou `data-xl` em destaque), variação com ícone e cor de status.
- **Gráficos** — moldura `card`, título `title-md`, legenda acima, paleta `chart-1…8` (ver *Colors*).
- **Code block** — `inset`, `type-code`, `rounded-lg`, botão de copiar.
- **Slide** — 1920×1080; capa em `.theme-electric`, seções em `.theme-signal`, conteúdo em `light`/`dark`; margens e grid em *Layout*.
- **Logo** — área de respiro igual à altura do `>`; tamanho mínimo de 96px de largura (wordmark) e 24px (símbolo); só sobre white, carbon-900 ou electric-600.

## Do's and Don'ts

- **Faça:** use `primary` para uma única ação principal por tela.
- **Faça:** use papéis (`bg-surface`, `text-fg-muted`) nos componentes; passos de rampa só em ilustração, gráficos e motion.
- **Faça:** mantenha texto ≥ 4.5:1 e elementos de interface ≥ 3:1 — o build confere.
- **Faça:** use Mono para números comparáveis, metadados e código; Sans para o resto.
- **Faça:** escolha borda antes de sombra; reserve o `glow` ao bloco de marca.
- **Não faça:** amarelo (`signal-300`) como texto, ícone ou linha sobre fundo claro — 1.26:1.
- **Não faça:** azul oficial (`electric-600`) como texto ou foco sobre fundo escuro — 1.80:1; no dark use `link`/`ring`.
- **Não faça:** gradientes decorativos, glassmorphism, sombras pesadas ou cantos muito arredondados.
- **Não faça:** várias cores de destaque na mesma tela — o azul é a marca, o amarelo é o sinal, o resto é apoio.
- **Não faça:** usar `warning` (laranja) como destaque de marca, nem o amarelo como alerta.
- **Não faça:** fontes além de IBM Plex Sans e IBM Plex Mono.
- **Não faça:** status só com cor — sempre ícone e rótulo.
