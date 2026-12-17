import { BASE } from './site.ts';

/**
 * Código de um exemplo a partir do HTML renderizado: sem as linhas vazias das pontas nem a
 * indentação comum, com cada ícone Lucide resumido a um comentário e os caminhos sem o prefixo
 * do site (`/ltco-design-system/logo/…` → `/logo/…`). Devolve HTML sem escapar.
 */
export function exampleCode(html: string): string {
  const lines = html.replace(/^\s*\n/, '').replace(/\n\s*$/, '').split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)?.[0].length ?? 0));
  return lines
    .map((l) => l.slice(indent))
    .join('\n')
    .replace(/<svg class="lucide lucide-([a-z0-9-]+)((?: [^"]*)?)"[^>]*>[\s\S]*?<\/svg>/g,
      (_, name: string, classes: string) => `<svg class="${classes.trim()}" aria-hidden="true"><!-- Lucide: ${name} --></svg>`)
    .replaceAll(`="${BASE}/`, '="/');
}
