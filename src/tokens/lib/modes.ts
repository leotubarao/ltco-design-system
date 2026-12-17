import { THEMES, ROLES, CHART_ROLES, SHADOW_ROLES } from './roles.ts';
import type { TokenInput } from '../types.ts';

const SELECTORS: Record<string, string> = {
  light: ':root, .light',
  dark: '.dark',
  'theme-electric': '.theme-electric',
  'theme-signal': '.theme-signal',
};
const SCHEME: Record<string, string> = { light: 'light', dark: 'dark', 'theme-electric': 'dark', 'theme-signal': 'light' };

/**
 * Papéis semânticos por tema como variáveis `--ltco-*` e o mapeamento para o Tailwind
 * (`@theme inline`), para que `bg-surface`, `text-fg`, `shadow-md` sigam o tema mais próximo.
 */
export function buildModes(tokens: TokenInput): string {
  const colors = tokens.colors ?? {};
  const elevation = tokens.elevation ?? {};
  const out: string[] = [];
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
  const mapping = [
    ...[...ROLES, ...CHART_ROLES].map((r) => `  --color-${r}: var(--ltco-${r});`),
    ...SHADOW_ROLES.map((r) => `  --${r}: var(--ltco-${r});`),
  ];
  out.push(
    // Cada ilha de tema recalcula --color-* (o @theme inline só os declara no :root, e lá
    // var() é resolvido uma vez): assim var(--color-surface) em CSS próprio segue o tema mais próximo.
    '.light, .dark, .theme-electric, .theme-signal {',
    '  background-color: var(--ltco-bg);',
    '  color: var(--ltco-fg);',
    ...mapping,
    '}',
    '',
    '@theme inline {',
    ...mapping,
    '}',
    '',
  );
  return out.join('\n');
}
