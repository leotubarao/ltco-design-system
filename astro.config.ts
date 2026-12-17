import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // site: 'https://design.exemplo.com.br', // descomente com o domínio próprio quando ele existir
  outDir: 'site',
  // O padrão do Astro 7 ('jsx') apaga espaços entre elementos: quebraria o texto e o código dos exemplos.
  compressHTML: false,
  build: { format: 'directory' },
  vite: { plugins: [tailwindcss()] },
});
