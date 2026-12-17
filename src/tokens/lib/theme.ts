import { RAMP_SPECS } from './ramps.ts';
import type { TokenInput } from '../types.ts';

const RAMP_COLOR = new RegExp(`^--color-(white|black|(${Object.keys(RAMP_SPECS).join('|')})-\\d+)$`);

function keep(name: string): boolean {
  if (name.startsWith('--color-')) return RAMP_COLOR.test(name);
  if (name.startsWith('--font-')) return false; // família/peso por token viram utilitários type-*
  if (name.startsWith('--spacing-container-')) return false; // viram --container-*
  return true;
}

/**
 * Filtra o @theme exportado pelo CLI oficial: mantém rampas, tamanhos, entrelinhas,
 * tracking, raios e espaçamentos; zera a paleta padrão do Tailwind.
 */
export function filterOfficialTheme(css: string): string {
  const decls = [...css.matchAll(/^\s*(--[A-Za-z0-9-]+):\s*([^;]+);/gm)]
    .filter(([, name]) => keep(name))
    .map(([, name, value]) => `  ${name}: ${value.trim()};`);
  return ['@theme static {', '  --color-*: initial;', ...decls, '}', ''].join('\n');
}

const FONT_STACKS: Record<string, string> = {
  'IBM Plex Sans': '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif',
  'IBM Plex Mono': '"IBM Plex Mono", ui-monospace, monospace',
};

/** Variáveis de tema que o CLI não exporta: famílias, entrelinhas, containers, curvas, durações e glow. */
export function buildThemeAdditions(tokens: TokenInput): string {
  const lines = [
    `  --font-sans: ${FONT_STACKS['IBM Plex Sans']};`,
    `  --font-mono: ${FONT_STACKS['IBM Plex Mono']};`,
  ];
  for (const [name, t] of Object.entries(tokens.typography ?? {})) {
    lines.push(`  --text-${name}--line-height: ${t.lineHeight};`);
    lines.push(`  --text-${name}--letter-spacing: ${t.letterSpacing};`);
    lines.push(`  --text-${name}--font-weight: ${t.fontWeight};`);
  }
  for (const [name, value] of Object.entries(tokens.spacing ?? {})) {
    if (name.startsWith('container-')) lines.push(`  --container-${name.slice('container-'.length)}: ${value};`);
  }
  for (const [name, value] of Object.entries(tokens.easing ?? {})) lines.push(`  --ease-${name}: ${value};`);
  for (const [name, value] of Object.entries(tokens.duration ?? {})) {
    lines.push(`  --duration-${name}: ${value};`);
    lines.push(`  --transition-duration-${name}: var(--duration-${name});`); // utilitário duration-<nome>
  }
  if (tokens.elevation?.glow) lines.push(`  --shadow-glow: ${tokens.elevation.glow};`);
  return ['@theme static {', ...lines, '}', ''].join('\n');
}

/** Acrescenta durações e curvas ao DTCG exportado pelo CLI (tipos `duration` e `cubicBezier`). */
export function augmentDtcg(dtcg: Record<string, unknown>, tokens: TokenInput): Record<string, unknown> {
  const out = { ...dtcg };
  out.duration = Object.fromEntries(Object.entries(tokens.duration ?? {}).map(([name, v]) => [
    name, { $type: 'duration', $value: { value: Number.parseFloat(v), unit: 'ms' } },
  ]));
  out.cubicBezier = Object.fromEntries(Object.entries(tokens.easing ?? {}).map(([name, v]) => [
    name, { $type: 'cubicBezier', $value: (v.match(/-?\d*\.?\d+/g) ?? []).map(Number) },
  ]));
  return out;
}
