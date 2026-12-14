# LTCO Design System — Design

Data: 2026-12-14 · Status: aguardando aprovação

## 1. Intenção

A LTCO está deixando de ser o portfólio de um desenvolvedor full-stack / UI designer para virar um **estúdio** que entrega sites bonitos *e funcionais*, sistemas e aplicativos. O design system é a base visual de tudo o que o estúdio produzir: **sites, apresentações, dashboards, motion graphics, sistemas e gráficos**. A sensação deve ser **tecnológica, confiante e minimalista**, nas versões **light e dark**.

Agora o escopo é **só o design system**. O novo site vem depois e vai consumir o que está aqui.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- `DESIGN.md` na raiz do repositório como **fonte única** dos tokens (YAML no topo) e das regras de uso (texto em português).
- Tokens exportados automaticamente para:
  - Tailwind v4 (`@theme`);
  - W3C DTCG (`tokens.json`), o formato que Figma (via plugins), slides e ferramentas de motion conseguem ler.
- Light e dark funcionando por **papéis semânticos** (`bg-surface`, `text-fg`…), sem `dark:` espalhado nos componentes.
- Paleta ampliada com as 3 cores oficiais, os neutros, as cores de status, matizes extras e paletas de gráfico, todas com contraste verificado.
- Tipografia só com **IBM Plex Sans** e **IBM Plex Mono**.
- Uma página de documentação (showcase) que mostra fundamentos e componentes nos dois modos.

**Não-objetivos (agora)**
- Construir o site do estúdio.
- Biblioteca no Figma, templates de Keynote/PowerPoint e projetos de After Effects. O `tokens.json` deixa isso pronto para depois.
- Pacote de componentes React/Vue. Os componentes são receitas HTML + classes Tailwind, sem depender de framework, porque o estúdio trabalha com Vue, React e WordPress.
- Redesenhar o logo.
- Publicar no npm.

**Anti-objetivos** (cenários que contariam como falha mesmo que tudo "funcione")
- Ficar com cara de template genérico ou "feito por IA": gradientes decorativos, glassmorphism, sombras pesadas, cantos muito arredondados e "fofos".
- Amarelo usado como texto sobre fundo claro (1,26:1).
- Azul oficial usado como texto sobre fundo escuro (1,80:1).
- Muitas cores de destaque na mesma tela. O azul é a marca, o amarelo é o sinal, e o resto é de apoio.

## 3. O que existe hoje (ltco.com.br)

- A página é uma só: o logo `ltco./>` em IBM Plex Mono 700, branco sobre um retângulo azul #1818E8 de cantos retos, com brilho azul (`0 15px 26px -6px rgb(24 24 232 / .45)`), e os ícones Feather de Instagram, LinkedIn e GitHub.
- O dark mode já existe e é ligado por horário: a classe `.dark` vai no `<html>` das 19h às 5h.
  - Dark: fundo #202027.
  - Light: fundo #FAFAFA.
- A fonte vem de um kit Typekit.
- Os SVGs do logo usam #FAFAFA (wordmark) e #FAFAFF (símbolo `./>`) como "branco". São valores diferentes do Pure White #FFFFFF da paleta (ver §11).

## 4. Restrições

**Cores oficiais (valores exatos, nunca arredondados):** Vivid Electric Blue `#1818E8`, Carbon Night `#202027`, amarelo `#FCE803`.
**Neutros do esboço (base, não oficiais):** Pure White `#FFFFFF`, Frost Gray `#F3F4F8`, Graphite Ink `#161619`.

Contrastes medidos (WCAG 2.x):

| Par | Razão | Uso permitido |
|---|---|---|
| Blue × White | 8.99 | texto e preenchimento |
| Blue × Frost | 8.18 | texto e preenchimento |
| Blue × Carbon | 1.80 | ✗ texto e foco. Só como bloco de cor com texto branco por cima |
| Yellow × White | 1.26 | ✗ texto, ícone ou linha de gráfico no light |
| Yellow × Carbon | 12.86 | texto, foco e destaque no dark |
| Yellow × Blue | 7.15 | texto amarelo sobre bloco azul (e vice-versa) |
| Carbon × White | 16.19 | texto principal no light |
| Frost × Ink | 16.43 | texto principal no dark |

**Teste da ferramenta oficial** (`@google/design.md`, feito em 2026-12-14):
- **Versão fixada em 0.4.0.** A 0.5.0 existe, mas a configuração do npm desta máquina bloqueia pacotes com menos de 7 dias.
- **Os nomes de token precisam ser planos.** O export `css-tailwind` falha com grupos aninhados (`electric.50` é inválido), então o certo é `electric-50`, `light-surface`, `chart-1`. Os exports `css-vars` e `dtcg` achatam sozinhos, mas o Tailwind não.
- **O export `css-tailwind` gera** `--color-*`, `--font-*`, `--text-*`, `--tracking-*`, `--font-weight-*`, `--radius-*` e `--spacing-*`.
- **Ele não gera** line-height, sombras, movimento nem a troca light/dark. O lint marca `motion` e chaves desconhecidas como `token-like-ignored`, que é só um aviso.
- **Valores `oklch()` são aceitos**, mas o export converte tudo para hex.
- **O lint confere contraste apenas** nos pares `backgroundColor`/`textColor` declarados em `components`, e o resultado é só um aviso. Ele também avisa sobre tokens "órfãos" (cada degrau de rampa não usado por um componente), o que é esperado aqui.
- **O build falha apenas em erros do lint**, não em avisos. A verificação de contraste que bloqueia o build é a nossa (§6.14).

**Tailwind v4:**
- O dark mode por classe usa `@custom-variant dark (&:where(.dark, .dark *));`.
- Os papéis semânticos usam `@theme inline { --color-surface: var(--surface); }`, com `:root` e `.dark` definindo os valores.

**Fontes:** IBM Plex Sans e IBM Plex Mono, ambas com licença OFL. Serão auto-hospedadas em woff2, com os subsets latin e latin-ext para os acentos do português, no lugar do Typekit.

**Idioma:** nomes de token em inglês e textos/regras em português (pt-BR).

## 5. Abordagens consideradas

1. **DESIGN.md como fonte única + CLI oficial + uma camada nossa (escolhida pelo usuário).**
   - Os valores ficam no YAML do DESIGN.md.
   - O CLI faz o lint e exporta o DTCG e a base do tema Tailwind.
   - Um script nosso lê o mesmo YAML e completa o que o CLI não gera: line-height, modos light/dark, sombras, movimento e temas de superfície.
   - Atende ao pedido (DESIGN.md no repo) com uma fonte só e cobre todas as mídias.
   - Custo: o formato está em "alpha", e parte do pipeline é nossa.
2. **CSS do Tailwind como fonte, com o DESIGN.md escrito à mão.** É o mais simples, mas são duas fontes que se desencontram, e nada sai pronto para Figma ou motion.
3. **Tokens JSON (DTCG) + Style Dictionary gerando tudo.** É o mais robusto em escala grande, mas exige mais pipeline, e o DESIGN.md vira um arquivo gerado.

## 6. O design

### 6.1 Estrutura do repositório

```
DESIGN.md                    ← fonte única (YAML + regras)
package.json                 ← scripts: lint, build, dev, palette
scripts/
  palette.mjs                ← gera rampas OKLCH → hex (ferramenta de autoria; resultado é colado no DESIGN.md)
  build.mjs                  ← lê DESIGN.md, roda o CLI oficial e escreve dist/
  check-contrast.mjs         ← verifica os pares de §6.3 nos 4 temas; falha o build
dist/                        ← versionado, para consumir sem build
  tokens.json                ← DTCG (CLI oficial)
  theme.css                  ← @theme Tailwind (CLI oficial + complementos)
  modes.css                  ← papéis semânticos: :root, .dark, .theme-electric, .theme-signal
  ltco.css                   ← entrada: tailwind + fontes + theme + modes + variant dark + base
fonts/                       ← IBM Plex Sans/Mono woff2 (latin, latin-ext)
assets/logo/                 ← ltco.svg (wordmark), ltco-symbol.svg (./>), PNGs
showcase/index.html          ← documentação viva (light/dark)
docs/superpowers/specs/      ← este documento
README.md                    ← como consumir
```

Para usar num projeto Tailwind v4, basta `@import "<caminho>/dist/ltco.css";`. O repositório pode entrar como dependência git, sem npm.

### 6.2 Cores: rampas

Todas as rampas têm os degraus **50–950** (11 passos, como no Tailwind). Elas são geradas em OKLCH com o croma limitado por degrau, para não estourar o sRGB, porque o azul tem croma 0.281 e os tons claros saturariam. As cores oficiais ficam **fixas** no degrau indicado.

| Rampa | Âncora fixa | Observação |
|---|---|---|
| `electric` (azul) | **600 = #1818E8** | 500 e abaixo clareiam. 400 é o azul de texto e foco no dark |
| `signal` (amarelo) | **300 = #FCE803** | Do 500 para cima o matiz vai para o âmbar, para os tons escuros não ficarem oliva |
| `carbon` (neutro, matiz ~285) | **100 = #F3F4F8 (Frost)**, **900 = #202027 (Carbon Night)**, **950 = #161619 (Graphite Ink)** | Neutro levemente frio, coerente com as oficiais |
| `red`, `orange`, `green`, `cyan`, `violet`, `pink` | — | Matizes extras ajustados ao croma da marca, para status, gráficos, ilustração e motion |

Além das rampas existem `white` (#FFFFFF), `black` e `transparent`.

**A paleta padrão do Tailwind é desligada** (`--color-*: initial`) e substituída por esta. Os nomes `red-500`, `green-600` etc. continuam funcionando, agora com os valores da LTCO.

### 6.3 Cores: papéis semânticos e temas

Os papéis são os mesmos em todos os temas. Só o valor muda.

| Papel | Light (`:root`) | Dark (`.dark`) |
|---|---|---|
| `bg` (página) | white | carbon-900 #202027 (o fundo atual do site) |
| `bg-subtle` (seções alternadas) | carbon-100 Frost | carbon-950 Ink |
| `surface` (cards, painéis) | white + `border` | carbon-850* (um pouco acima do bg) |
| `surface-raised` (menus, modais) | white + sombra | carbon-800 |
| `inset` (campos, código) | carbon-50 | carbon-950 Ink |
| `fg` (texto principal) | carbon-900 | carbon-100 Frost |
| `fg-muted` (≥ 4.5:1) | carbon-600 | carbon-300 |
| `fg-subtle` (placeholder/disabled) | carbon-400 | carbon-500 |
| `border` / `border-strong` | carbon-200 / carbon-300 | carbon-700 / carbon-600 |
| `primary` (preenchimento de ação) | **#1818E8** | **#1818E8** (fica igual: branco sobre ele dá 8.99:1) |
| `primary-hover` | electric-700 | electric-500 |
| `on-primary` | white | white |
| `link` / `fg-brand` | electric-600 | electric-400 (≥ 4.5:1 sobre carbon-900) |
| `accent` (sinal, destaque) | signal-300 #FCE803 (só como fundo) | signal-300 |
| `on-accent` | carbon-900 | carbon-900 |
| `ring` (foco, ≥ 3:1) | electric-600 | electric-400 (≥ 3:1). Se falhar, signal-300 |
| `success` / `warning` / `danger` / `info` | cada um com `-fg`, `-bg`, `-border`, `-solid`, `on-` | idem |

\* carbon-850 é um passo intermediário gerado só para o papel `surface` no dark.

**Status:**
- **success** = green;
- **warning** = orange/âmbar, separado do amarelo da marca para o destaque não parecer alerta;
- **danger** = red, bem distinto do azul e do amarelo;
- **info** = electric.

**Temas de superfície**, aplicados por classe e podendo ser aninhados. São as combinações para seções, slides e motion:
- `light` (padrão) e `dark`;
- `.theme-electric`: fundo #1818E8, texto white e destaque signal-300 (7.15:1). É o "bloco do logo";
- `.theme-signal`: fundo #FCE803, texto carbon-900 e destaque electric-600.

Os temas de superfície redefinem os mesmos papéis da tabela. Os papéis que perderiam sentido são invertidos:
- dentro de `.theme-electric`, `primary` vira white com `on-primary` electric-600, e `ring` vira signal-300;
- dentro de `.theme-signal`, `primary` vira carbon-900 com `on-primary` white, e `link` vira electric-600 (7.15:1).

**Combinações aprovadas:** uma tabela no DESIGN.md com cada par fundo/texto permitido e sua razão de contraste, a partir dos valores de §4.

### 6.4 Cores: dados e gráficos

- **Categórica (8 cores):** electric primeiro, depois signal e os matizes extras. Há variantes para o light e para o dark, porque o #FCE803 não serve como linha no fundo claro. No light ele vira um tom signal mais escuro. A ordem é pensada para quem tem daltonismo.
- **Sequencial:** a rampa electric.
- **Divergente:** electric ↔ carbon claro ↔ signal/orange. A dupla azul–amarelo é segura para daltônicos.
- **Estilo de gráfico:**
  - grade em `border`;
  - eixos e rótulos em Plex Mono `label-sm` com `fg-muted`;
  - números tabulares.
- Na fase de plano, a paleta de dados será validada com a skill **dataviz** e o validador dela.

### 6.5 Tipografia

**Famílias:**
- `sans`: IBM Plex Sans, com os pesos 400, 500, 600, 700 e o itálico 400;
- `mono`: IBM Plex Mono, com os pesos 400, 500, 600 e 700. O 700 é o peso do logo.

**Papéis:**
- **Sans** é para tudo o que se lê: títulos, texto e interface.
- **Mono** é a assinatura técnica:
  - eyebrows/overlines (caixa alta, tracking +0.08em);
  - rótulos de dados e números de KPI;
  - código;
  - metadados (datas, tags, versões);
  - frases de impacto ocasionais que ecoam o logo.

**Tokens** (com size, line-height, tracking e peso):

| Grupo | Tokens |
|---|---|
| Display | `display-2xl` 96 · `display-xl` 72 · `display-lg` 60 (Sans 600, tracking negativo); `display-mono` (Mono 700, uso raro) |
| Headline | `headline-lg` 48 · `headline-md` 36 · `headline-sm` 30 |
| Title | `title-lg` 24 · `title-md` 20 |
| Body | `body-lg` 18 · `body-md` 16 · `body-sm` 14 |
| Label | `label-md` 14 · `label-sm` 12 (Sans 500) |
| Mono | `overline` 12 · `code` 14 · `data-xl` 48 · `data-lg` 30 · `data-md` 20 (Mono 500, `tnum`) |

**Base:** a escala de tamanhos do Tailwind (`text-xs` … `text-9xl`) continua disponível. Os tokens acima são os papéis recomendados.

**Slides** (1920×1080):
- `slide-title` 96;
- `slide-heading` 64;
- `slide-body` 32;
- `slide-caption` 24.

### 6.6 Layout e espaçamento

**Espaçamento:**
- A base continua a do Tailwind (`--spacing: 0.25rem`, 4px). A escala numérica **não** é redefinida no DESIGN.md.
- O YAML guarda só espaçamentos semânticos:
  - `gutter` (16 no mobile / 24 no desktop);
  - `section-sm` 64, `section-md` 96, `section-lg` 128;
  - `stack-*` para ritmo vertical.

**Breakpoints:** os padrões do Tailwind.

**Containers:**
- `prose` 720;
- `content` 1280;
- `wide` 1440.

**Grid:** 12 colunas.

**Formatos:**
- **Dashboard:** sidebar 256 (64 recolhida) e topbar 56.
- **Slide:** 1920×1080, margens 96/80 e 12 colunas com gutter 32.
- **Social/motion:** 1080×1080, 1080×1350 e 1080×1920, com áreas seguras.

### 6.7 Formas

O logo tem cantos retos e o esboço tem cantos arredondados. O meio-termo é: **controles levemente arredondados, blocos de marca retos**.

| Token | Valor | Uso |
|---|---|---|
| `none` | 0 | logo, blocos de marca, faixas de slide |
| `xs` | 2px | tags pequenas e marcações |
| `sm` | 4px | checkbox, tooltip |
| `md` | 6px | **botões e campos (padrão)** |
| `lg` | 8px | cards e menus |
| `xl` | 12px | modais e cards grandes |
| `2xl` | 16px | painéis de destaque (o mesmo do esboço da paleta) |
| `full` | 9999px | pills e avatares |

### 6.8 Elevação

- **A borda vem antes da sombra.**
- Sombras `xs`, `sm`, `md` e `lg`:
  - suaves, com o matiz do carbon;
  - no dark ficam mais escuras, e a hierarquia vem principalmente da superfície mais clara.
- **`glow`** é a sombra-assinatura do site atual (`0 15px 26px -6px rgb(24 24 232 / .45)`). Ela fica reservada ao bloco de marca e, no máximo, a um CTA de destaque por tela.

### 6.9 Movimento

**Durações:**
- `instant` 80ms;
- `fast` 150ms;
- `base` 240ms;
- `slow` 400ms;
- `slower` 640ms.

**Curvas:**
- `standard` `cubic-bezier(0.2, 0, 0, 1)`;
- `enter` `cubic-bezier(0, 0, 0, 1)`;
- `exit` `cubic-bezier(0.3, 0, 1, 1)`;
- `emphasized` `cubic-bezier(0.2, 0, 0, 1.2)` (snap leve).

**Papéis:**
- `state-change` (fast/standard);
- `surface-enter` (base/enter);
- `surface-exit` (fast/exit);
- `page-transition` (slow/standard).

**Motion graphics:**
- tabela de equivalência em frames a 30 e 60 fps;
- movimentos de marca:
  - *type-on* em Mono;
  - cursor piscando a 530ms;
  - entrada do `./>`.

**Acessibilidade:** `prefers-reduced-motion` reduz os movimentos para fade ou nada.

### 6.10 Voz e conteúdo (curto)

- Português direto, frases curtas e técnico sem jargão.
- Números concretos em vez de adjetivos.
- Mono para metadados.
- Nada de promessas vagas.

### 6.11 Componentes

Cada componente tem tokens em `components` no DESIGN.md (o que também alimenta o lint de contraste) e uma receita HTML + Tailwind no showcase, nos dois modos, com os estados hover, focus, disabled e, quando couber, loading/erro.

- **Ação:** button (primary, secondary, outline, ghost, accent, danger; sm/md/lg; só ícone; loading) e link.
- **Formulário:**
  - field (label, ajuda, erro);
  - input, textarea e select;
  - checkbox, radio e switch.
- **Feedback:** badge/tag, alert/callout, toast, progress, skeleton e empty state.
- **Estrutura:**
  - card;
  - tabs;
  - top nav e sidebar nav;
  - breadcrumb e pagination;
  - table;
  - dialog, dropdown menu e tooltip;
  - avatar.
- **Dados:** stat/KPI tile, frame de gráfico (exemplos de linha e barra com a paleta) e code block.
- **Marca e mídia:**
  - uso do logo (área de respiro, tamanho mínimo, logo sobre white, carbon e electric);
  - 5 layouts de slide (capa, seção, conteúdo, métrica, citação) em 16:9 reduzido.

**Ícones:** Lucide (continuação mantida do Feather, que o site já usa), com traço 1.5.

### 6.12 Light/dark em uso

- A classe `.dark` vai no `<html>` (como no site atual) com `@custom-variant dark`.
- Um snippet de tema com 3 modos:
  - `auto` segue o sistema;
  - `light`;
  - `dark`.
- A escolha fica salva no `localStorage`, e o script roda no `<head>` para não piscar.
- O comportamento por horário do site atual fica documentado como opção.

### 6.13 Showcase

- É um arquivo `showcase/index.html` compilado com o CSS do `dist/`.
- **Navegação lateral:**
  - Fundamentos: cores, tipografia, espaçamento, formas, elevação, movimento, grid e logo;
  - Componentes;
  - Dados;
  - Slides.
- **Recursos:**
  - botão para alternar light/dark;
  - cada amostra de cor mostra hex, token e contraste.

### 6.14 Build e verificação

- **`npm run lint`:** roda `design.md lint DESIGN.md` (versão 0.4.0 fixa). Falha só em erro.
- **`npm run build`:**
  1. roda o lint;
  2. exporta o DTCG e o `css-tailwind` pelo CLI;
  3. `build.mjs` complementa o tema:
     - gera os line-heights (`--text-*--line-height`), as sombras, `--ease-*`, `--duration-*`, o `modes.css` e os temas de superfície;
     - gera utilitários compostos `type-<token>` (família + tamanho + line-height + tracking + peso; ex.: `type-overline`, `type-data-lg`);
     - descarta do `@theme` as variáveis `--font-<token>` por token de tipografia e os tokens `light-*` e `dark-*` (estes viram papéis);
  4. roda `check-contrast.mjs` em todos os pares de §6.3 nos 4 temas e **falha o build** se algum texto ficar abaixo de 4.5:1 ou algum elemento de interface abaixo de 3:1;
  5. compila o CSS do showcase com o `@tailwindcss/cli`.
- **`npm run dev`:** observa e recompila o showcase.
- **Verificação final:** capturas do showcase em light e dark num navegador real.

## 7. Decisões que ficam com quem constrói

- Valores exatos de cada degrau das rampas, seguindo as âncoras e os limites de §6.2 e passando nos contrastes de §6.3.
- Ordem final da paleta categórica, desde que passe no validador da skill dataviz.
- Origem dos arquivos de fonte (por exemplo, pacotes `@fontsource` de IBM Plex Sans/Mono ou o repositório oficial da IBM) e pesos efetivamente incluídos, se o tamanho do pacote pedir corte.
- Layout e copy do showcase dentro da estrutura de §6.13.
- Valores finais de sombra.

## 8. Decisões tomadas por mim (para revisão)

1. Nomes das rampas: `electric`, `signal`, `carbon`. O amarelo foi chamado de **Signal Yellow**.
2. A paleta padrão do Tailwind é substituída, e os nomes `red`, `green`… ficam com valores da LTCO.
3. Warning é laranja/âmbar, e não o amarelo da marca. Info é azul.
4. No dark, a página fica em #202027 (como o site atual) e as seções internas em #161619.
5. O azul oficial continua como preenchimento de botão no dark. Texto, link e foco usam um tom mais claro.
6. Raio padrão de 6px em controles, 8–12px em cards e 0 nos blocos de marca.
7. Temas extras `.theme-electric` e `.theme-signal` para seções, slides e motion.
8. Ícones Lucide.
9. Componentes como receitas HTML + Tailwind, e não como pacote React/Vue.
10. O `dist/` é versionado no git para consumir sem build.

## 9. Pontos em aberto para o usuário

- Os SVGs do logo usam #FAFAFA e #FAFAFF como branco, enquanto o branco da paleta é #FFFFFF. Os arquivos ficam intactos por enquanto (redesenho do logo é não-objetivo), mas vale decidir qual branco o logo deve usar.
