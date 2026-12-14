import { THEMES, ROLES, CHART_ROLES, SHADOW_ROLES } from './roles.mjs';

const SELECTORS = {
  light: ':root, .light',
  dark: '.dark',
  'theme-electric': '.theme-electric',
  'theme-signal': '.theme-signal',
};
const SCHEME = { light: 'light', dark: 'dark', 'theme-electric': 'dark', 'theme-signal': 'light' };

/**
 * Papéis semânticos por tema como variáveis `--ltco-*` e o mapeamento para o Tailwind
 * (`@theme inline`), para que `bg-surface`, `text-fg`, `shadow-md` sigam o tema mais próximo.
 */
export function buildModes(tokens) {
  const colors = tokens.colors ?? {};
  const elevation = tokens.elevation ?? {};
  const out = [];
  for (const theme of THEMES) {
    const lines = [`  color-scheme: ${SCHEME[theme]};`];
    for (const role of [...ROLES, ...CHART_ROLES]) {
      const value = colors[`${theme}-${role}`];
      if (value) lines.push(`  --ltco-${role}: ${value};`);
    }
    for (const role of SHADOW_ROLES) {
      const value = elevation[`${theme}-${role}`];
      if (value) lines.push(`  --ltco-${role}: ${value};`);
    }
    out.push(`${SELECTORS[theme]} {`, ...lines, '}', '');
  }
  out.push(
    '.light, .dark, .theme-electric, .theme-signal {',
    '  background-color: var(--ltco-bg);',
    '  color: var(--ltco-fg);',
    '}',
    '',
    '@theme inline {',
    ...[...ROLES, ...CHART_ROLES].map((r) => `  --color-${r}: var(--ltco-${r});`),
    ...SHADOW_ROLES.map((r) => `  --${r}: var(--ltco-${r});`),
    '}',
    '',
  );
  return out.join('\n');
}
