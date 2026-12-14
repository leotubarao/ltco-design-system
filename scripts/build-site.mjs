import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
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

/**
 * Monta o site estático (GitHub Pages) em outDir: copia o dist, os logos e o JS,
 * renderiza cada página no layout e compila o CSS com o Tailwind.
 */
export async function buildSite({ distDir = 'dist', srcDir = 'site-src', outDir = 'site', compileCss = true } = {}) {
  const abs = (p) => resolve(ROOT, p);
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
    const content = source.replace(/^<!--[\s\S]*?-->\s*/, '');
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
