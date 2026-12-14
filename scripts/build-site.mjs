import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Páginas do site, na ordem da navegação. */
export const PAGES = [
  { file: 'index.html', label: 'Visão geral' },
  { file: 'fundamentos.html', label: 'Fundamentos' },
  { file: 'componentes.html', label: 'Componentes' },
  { file: 'dados.html', label: 'Dados e gráficos' },
  { file: 'slides.html', label: 'Slides' },
];

const NAV_LINK = 'nav-link';
const TOC_LINK = 'toc-link';

function renderNav(pages, active) {
  return pages
    .map(({ file, label }) => `<a class="${NAV_LINK}" href="${file}"${file === active ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('\n');
}

function renderToc(content) {
  const items = [...content.matchAll(/<section\b[^>]*>/g)]
    .map(([tag]) => [tag.match(/\bid="([^"]+)"/)?.[1], tag.match(/\bdata-nav="([^"]+)"/)?.[1]])
    .filter(([id, label]) => id && label)
    .map(([id, label]) => `<li><a class="${TOC_LINK}" href="#${id}">${label}</a></li>`);
  return items.length ? `<ol class="toc">\n${items.join('\n')}\n</ol>` : '';
}

const LUCIDE_DIR = resolve(ROOT, 'node_modules/lucide-static/icons');

/** `{{icon:nome classes}}` → SVG inline do Lucide com traço 1.5 e aria-hidden. */
export function renderIcons(html) {
  return html.replace(/\{\{icon:([a-z0-9-]+)((?:\s+[^}\s]+)*)\s*\}\}/g, (_, name, classes) => {
    const file = join(LUCIDE_DIR, `${name}.svg`);
    if (!existsSync(file)) throw new Error(`ícone Lucide "${name}" não encontrado`);
    const inner = readFileSync(file, 'utf8').match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1]
      .split('\n').map((l) => l.trim()).filter(Boolean).join('');
    const cls = ['lucide', `lucide-${name}`, ...classes.trim().split(/\s+/).filter(Boolean)].join(' ');
    return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  });
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function dedent(text) {
  const lines = text.replace(/^\s*\n/, '').replace(/\n\s*$/, '').split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(indent)).join('\n');
}

/**
 * `<example preview="classes">HTML</example>` → o HTML ao vivo numa área de preview e,
 * abaixo, o mesmo HTML escapado num bloco de código (ícones resumidos a um comentário).
 */
export function renderExamples(html) {
  return html.replace(/<example(?:\s+preview="([^"]*)")?\s*>([\s\S]*?)<\/example>/g, (_, preview, body) => {
    const source = dedent(body);
    const code = source.replace(/\{\{icon:([a-z0-9-]+)((?:\s+[^}\s]+)*)\s*\}\}/g, (__, name, classes) =>
      `<svg class="${classes.trim()}" aria-hidden="true"><!-- Lucide: ${name} --></svg>`);
    return [
      '<div class="example">',
      `<div class="example-preview${preview ? ` ${preview}` : ''}">`,
      source,
      '</div>',
      `<pre class="code example-code" tabindex="0"><code>${escapeHtml(code)}\n</code></pre>`,
      '</div>',
    ].join('\n');
  });
}

/**
 * Monta o site estático (GitHub Pages) em outDir: copia o dist, os logos e o JS,
 * renderiza cada página no layout e compila o CSS com o Tailwind.
 */
export async function buildSite({ distDir = 'dist', srcDir = 'site-src', outDir = 'site', compileCss = true } = {}) {
  const abs = (p) => resolve(ROOT, p);
  if (abs(outDir) === ROOT || !abs(outDir).startsWith(ROOT)) throw new Error(`outDir inválido: ${outDir}`);
  rmSync(abs(outDir), { recursive: true, force: true }); // site/ é 100% gerado: nada antigo sobrevive
  const assets = join(abs(outDir), 'assets');
  mkdirSync(join(assets, 'logo'), { recursive: true });
  cpSync(abs(distDir), join(assets, 'ltco'), { recursive: true });
  copyFileSync(abs('DESIGN.md'), join(assets, 'ltco', 'DESIGN.md'));
  for (const f of readdirSync(abs('assets/logo'))) copyFileSync(join(abs('assets/logo'), f), join(assets, 'logo', f));
  copyFileSync(abs('src/site.js'), join(assets, 'site.js'));

  const layout = readFileSync(join(abs(srcDir), 'layout.html'), 'utf8');
  const available = PAGES.filter(({ file }) => existsSync(join(abs(srcDir), 'pages', file)));
  for (const { file } of available) {
    const source = readFileSync(join(abs(srcDir), 'pages', file), 'utf8');
    const title = source.match(/^<!--\s*title:\s*(.+?)\s*-->/)?.[1] ?? 'LTCO';
    const content = renderIcons(renderExamples(source.replace(/^<!--[\s\S]*?-->\s*/, '')));
    // Substituição por função: o texto das páginas pode conter $&, $' etc. (exemplos de código).
    const html = layout
      .replaceAll('{{title}}', () => title)
      .replace('{{nav}}', () => renderNav(available, file))
      .replace('{{toc}}', () => renderToc(content))
      .replace('{{content}}', () => content);
    writeFileSync(join(abs(outDir), file), html);
  }
  writeFileSync(join(abs(outDir), '.nojekyll'), '');

  if (compileCss) {
    execFileSync(abs('node_modules/.bin/tailwindcss'), ['-i', abs('src/site.css'), '-o', join(assets, 'site.css'), '--minify'], { cwd: ROOT, stdio: 'pipe' });
  }
  return { pages: available.map(({ file }) => file) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildSite()
    .then(({ pages }) => console.log(`✔ site gerado: ${pages.join(', ')}`))
    .catch((error) => { console.error(`✖ build do site falhou\n${error.stderr?.toString() ?? ''}${error.message}`); process.exit(1); });
}
