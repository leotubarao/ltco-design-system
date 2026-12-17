// Teste de UI do site gerado (site/), servido por HTTP: abre cada rota em light e dark e
// verifica seções, erros de console, acessibilidade (axe, WCAG 2 A/AA) e as checagens de
// comportamento da rota; salva capturas em .snaps/.
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { PAGE_SECTIONS } from './sections.ts';
import { CHECKS } from './checks.ts';
import type { Mode } from './checks.ts';
import { serve } from './serve.ts';
import { BASE } from '../../src/lib/site.ts';

const SITE = resolve('site');
const SNAPS = resolve('.snaps');
if (!existsSync(resolve(SITE, 'index.html'))) {
  console.log('✖ test:ui — site/ não encontrado: rode npm run build antes');
  process.exit(1);
}
mkdirSync(SNAPS, { recursive: true });
const only = process.argv[2];

/** Nome da captura: `index` para `/`, o segmento da rota nas demais. */
const snapName = (route: string) => route.replace(/^\/|\/$/g, '') || 'index';

const server = await serve(SITE, BASE);
const browser = await chromium.launch();
const problems: string[] = [];
for (const [route, sections] of Object.entries(PAGE_SECTIONS)) {
  if (only && route !== only) continue;
  for (const mode of ['light', 'dark'] as Mode[]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', (err) => errors.push(err.message));
    const where = `${route} [${mode}]`;
    const response = await page.goto(server.url + BASE + route).catch((e: Error) => e);
    if (response instanceof Error || !response?.ok()) {
      problems.push(`${where}: não abriu (${response instanceof Error ? response.message.split('\n')[0] : response?.status()})`);
      await context.close();
      continue;
    }
    await page.evaluate((m) => localStorage.setItem('ltco-theme', m), mode);
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);

    const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    if (isDark !== (mode === 'dark')) problems.push(`${where}: classe .dark não corresponde ao modo`);
    for (const id of sections) {
      if (!(await page.$(`section#${id}`))) problems.push(`${where}: seção #${id} ausente`);
    }
    // A última seção fecha a página sem linha (scripts da página vêm depois dela no <main>).
    const lastBorder = await page.$$eval('main > section', (all) => (all.length ? getComputedStyle(all[all.length - 1]).borderBottomWidth : '0px'));
    if (lastBorder !== '0px') problems.push(`${where}: última seção com borda inferior (${lastBorder})`);
    // Conteúdo largo (código dos exemplos, tabelas) rola dentro do próprio bloco, nunca a página.
    const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflowX > 0) problems.push(`${where}: página rola na horizontal (${overflowX}px além da janela)`);

    // Única exclusão: os exemplos de combinação proibida em fundamentos#combinacoes, reprovados de propósito.
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).exclude('[data-contrast-demo]').analyze();
    for (const v of axe.violations) {
      const targets = v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ');
      problems.push(`${where}: axe ${v.id} (${v.nodes.length}) — ${v.help} → ${targets}`);
    }

    await page.screenshot({ path: `${SNAPS}/${snapName(route)}-${mode}.png`, fullPage: true });

    // Depois da captura: as checagens podem mexer na página (tema, diálogos, foco).
    const check = CHECKS[route];
    if (check) {
      const found = await check(page, mode).catch((e: Error) => [`checagem lançou erro — ${e.message.split('\n')[0]}`]);
      for (const p of found) problems.push(`${where}: ${p}`);
    }
    for (const e of errors) problems.push(`${where}: erro de console — ${e}`);
    await context.close();
  }
}
await browser.close();
await server.close();

if (problems.length) {
  console.log(`✖ test:ui — ${problems.length} problema(s):`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exit(1);
}
console.log(`✔ test:ui — ${Object.keys(PAGE_SECTIONS).length} página(s) em light e dark sem problemas. Capturas em .snaps/`);
