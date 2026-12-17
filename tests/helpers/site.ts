import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'astro';
import { PAGES } from '../../src/lib/nav.ts';

/** Onde os testes geram o site (fora do site/ de verdade). */
export const SITE_OUT = 'tests/.tmp/site';

/** Rotas da v1, todas presentes no menu desde o início. */
export const V1_ROUTES = PAGES.map((p) => p.href);

let pending: Promise<string> | undefined;

/**
 * Gera o site com o Astro uma vez por processo. Antes, deixa um arquivo velho na saída
 * para provar que o build não deixa nada antigo para trás.
 */
export function builtSite(): Promise<string> {
  pending ??= (async () => {
    mkdirSync(SITE_OUT, { recursive: true });
    writeFileSync(join(SITE_OUT, 'pagina-velha.html'), '<p>velha</p>');
    await build({ root: process.cwd(), outDir: SITE_OUT, logLevel: 'error' });
    return SITE_OUT;
  })();
  return pending;
}

/** Arquivo gerado de uma rota (`/` → index.html, `/x/` → x/index.html). */
export function routeFile(route: string): string {
  return join(SITE_OUT, route, 'index.html');
}

/** HTML gerado de uma rota. Chame depois de `await builtSite()`. */
export function page(route: string): string {
  return readFileSync(routeFile(route), 'utf8');
}

/** HTML de uma página da v1 congelada. */
export function v1Page(name: string): string {
  return readFileSync(`tests/fixtures/v1/pages/${name}.html`, 'utf8');
}

/** Conteúdo de `<main id="conteudo">`. */
export function mainHtml(html: string): string {
  const start = html.search(/<main\b[^>]*\bid="conteudo"[^>]*>/);
  if (start < 0) throw new Error('página sem <main id="conteudo">');
  const open = html.indexOf('>', start) + 1;
  return html.slice(open, html.lastIndexOf('</main>'));
}

const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', '#39': "'", nbsp: '\u00a0' };

/** Texto visível do conteúdo, sem código de exemplo, scripts, estilos e SVG, com espaços colapsados. */
export function mainText(html: string): string {
  return mainHtml(html)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[\s\S]*?<\/script>/g, '')
    .replace(/<style\b[\s\S]*?<\/style>/g, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/g, '')
    .replace(/<pre class="code example-code"[\s\S]*?<\/pre>/g, '')
    .replace(/<(?:[^>"']|"[^"]*"|'[^']*')*>/g, ' ')
    .replace(/&(lt|gt|amp|quot|#39|nbsp);/g, (_, e: string) => ENTITIES[e])
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(Number.parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/\s+/g, ' ')
    .trim();
}

/** Texto (decodificado) do código de cada exemplo, na ordem da página. */
export function exampleCodes(html: string): string[] {
  return [...mainHtml(html).matchAll(/<pre class="code example-code"[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)]
    .map((m) => m[1].replace(/&(lt|gt|amp|quot|#39|nbsp);/g, (_, e: string) => ENTITIES[e]));
}

/** Aplica à v1 a mesma troca de caminhos da conversão das páginas (assets/ e X.html → rotas). */
export function v1Paths(text: string): string {
  return text
    .replace(/assets\/(logo|ltco)\//g, '/$1/')
    .replace(/(href=")index\.html/g, '$1/')
    .replace(/(href=")([a-z-]+)\.html/g, '$1/$2/');
}

/** `href`/`src` internos (começam com `/` ou `#`, mas não `//`). */
export function internalRefs(html: string): string[] {
  return [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((m) => m[1]).filter((u) => /^(\/(?!\/)|#)/.test(u));
}
