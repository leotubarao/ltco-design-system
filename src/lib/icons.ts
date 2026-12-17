import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const LUCIDE_DIR = resolve('node_modules/lucide-static/icons');

/** SVG inline de um ícone Lucide, com traço 1.5 e `aria-hidden` (mesma marcação da v1). */
export function lucideSvg(name: string, classes = ''): string {
  const file = join(LUCIDE_DIR, `${name}.svg`);
  if (!/^[a-z0-9-]+$/.test(name) || !existsSync(file)) throw new Error(`ícone Lucide "${name}" não encontrado`);
  const inner = (readFileSync(file, 'utf8').match(/<svg[^>]*>([\s\S]*)<\/svg>/)?.[1] ?? '')
    .split('\n').map((l) => l.trim()).filter(Boolean).join('');
  const cls = ['lucide', `lucide-${name}`, ...classes.trim().split(/\s+/).filter(Boolean)].join(' ');
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}
