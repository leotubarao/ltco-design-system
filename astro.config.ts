import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { BASE, SITE } from './src/lib/site.ts';

export default defineConfig({
  // GitHub Pages do repositório: https://leotubarao.github.io/ltco-design-system/ (valores em src/lib/site.ts)
  site: SITE,
  base: BASE,
  outDir: 'site',
  // O padrão do Astro 7 ('jsx') apaga espaços entre elementos: quebraria o texto e o código dos exemplos.
  compressHTML: false,
  build: { format: 'directory' },
  vite: { plugins: [tailwindcss()] },
});
