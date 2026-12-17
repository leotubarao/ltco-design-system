/** Temas que redefinem os papéis semânticos (classe CSS = nome do tema). */
export const THEMES = ['light', 'dark', 'theme-electric', 'theme-signal'];

export const STATUS = ['success', 'warning', 'danger', 'info'];

const CORE_ROLES = [
  'bg', 'bg-subtle', 'surface', 'surface-raised', 'inset',
  'fg', 'fg-muted', 'fg-subtle', 'border', 'border-strong',
  'primary', 'primary-hover', 'on-primary', 'link', 'fg-brand',
  'accent', 'on-accent', 'ring',
];

/** Papéis de cor obrigatórios em todos os temas (18 centrais + 5 por status). */
export const ROLES = [
  ...CORE_ROLES,
  ...STATUS.flatMap((s) => [`${s}-fg`, `${s}-bg`, `${s}-border`, `${s}-solid`, `on-${s}`]),
];

/** Paleta categórica de gráficos — só light e dark. */
export const CHART_ROLES = Array.from({ length: 8 }, (_, i) => `chart-${i + 1}`);

/** Sombras por modo (grupo `elevation`) — só light e dark. */
export const SHADOW_ROLES = ['shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-lg'];

const ALL = THEMES;
const MODES = ['light', 'dark'];
/** Um par fundo/texto e o contraste mínimo, nos temas indicados. */
export interface RequiredPair {
  fg: string;
  bg: string;
  min: number;
  themes: string[];
}

const pair = (fg: string, bg: string, min: number, themes: string[] = ALL): RequiredPair => ({ fg, bg, min, themes });

/** Pares fundo/texto que precisam passar no contraste (spec §6.3). */
export const REQUIRED_PAIRS: RequiredPair[] = [
  ...['bg', 'bg-subtle', 'surface', 'surface-raised', 'inset'].map((bg) => pair('fg', bg, 4.5)),
  pair('fg-muted', 'bg', 4.5),
  pair('fg-muted', 'surface', 4.5),
  pair('link', 'bg', 4.5),
  pair('link', 'surface', 4.5),
  pair('fg-brand', 'bg', 4.5),
  pair('on-primary', 'primary', 4.5),
  pair('on-primary', 'primary-hover', 4.5),
  pair('on-accent', 'accent', 4.5),
  ...STATUS.flatMap((s) => [pair(`${s}-fg`, `${s}-bg`, 4.5), pair(`on-${s}`, `${s}-solid`, 4.5)]),
  ...STATUS.map((s) => pair(`${s}-fg`, 'bg', 4.5, MODES)),
  pair('ring', 'bg', 3),
  pair('ring', 'surface', 3),
  pair('border-strong', 'bg', 3),
  ...CHART_ROLES.map((c) => pair(c, 'bg', 3, MODES)),
];
