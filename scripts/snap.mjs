// Teste de UI do site: abre cada página em light e dark, verifica seções, erros de console,
// acessibilidade (axe, WCAG 2 A/AA) e o aninhamento de temas; salva capturas em .snaps/.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { PAGE_SECTIONS } from '../tests/ui/sections.mjs';

const SITE = resolve('site');
const SNAPS = resolve('.snaps');
mkdirSync(SNAPS, { recursive: true });
const only = process.argv[2];

const browser = await chromium.launch();
const problems = [];
for (const [file, sections] of Object.entries(PAGE_SECTIONS)) {
  if (only && file !== only) continue;
  for (const mode of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', (err) => errors.push(err.message));
    const url = pathToFileURL(resolve(SITE, file)).href;
    const where = `${file} [${mode}]`;
    const response = await page.goto(url).catch((e) => e);
    if (response instanceof Error) { problems.push(`${where}: não abriu (${response.message.split('\n')[0]})`); await context.close(); continue; }
    await page.evaluate((m) => localStorage.setItem('ltco-theme', m), mode);
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);

    const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    if (isDark !== (mode === 'dark')) problems.push(`${where}: classe .dark não corresponde ao modo`);
    for (const id of sections) {
      if (!(await page.$(`section#${id}`))) problems.push(`${where}: seção #${id} ausente`);
    }
    for (const e of errors) problems.push(`${where}: erro de console — ${e}`);

    // Única exclusão: os exemplos de combinação proibida em fundamentos#combinacoes, reprovados de propósito.
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).exclude('[data-contrast-demo]').analyze();
    for (const v of axe.violations) {
      const targets = v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ');
      problems.push(`${where}: axe ${v.id} (${v.nodes.length}) — ${v.help} → ${targets}`);
    }

    if (file === 'fundamentos.html') {
      const color = await page.$eval('[data-test="nested-fg"]', (el) => getComputedStyle(el).color).catch(() => null);
      if (color !== 'rgb(32, 32, 39)') problems.push(`${where}: RF5 temas aninhados — esperado rgb(32, 32, 39), obtido ${color}`);
      // CSS próprio com var(--color-fg) dentro da ilha também segue o tema mais próximo.
      const varFg = await page.$eval('[data-test="nested-fg"]', (el) => getComputedStyle(el).getPropertyValue('--color-fg').trim().toUpperCase()).catch(() => null);
      if (varFg !== '#202027') problems.push(`${where}: var(--color-fg) em tema aninhado — esperado #202027, obtido ${varFg}`);
      // Foco dentro de .theme-electric usa o ring do tema mais próximo (signal-300), não o do :root.
      await page.focus('[data-test="nested-focus"]');
      const ring = await page.$eval('[data-test="nested-focus"]', (el) => (el.matches(':focus-visible') ? getComputedStyle(el).outlineColor : 'sem :focus-visible')).catch(() => null);
      if (ring !== 'rgb(252, 232, 3)') problems.push(`${where}: foco em tema aninhado — esperado rgb(252, 232, 3), obtido ${ring}`);
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
    }

    await page.screenshot({ path: `${SNAPS}/${file.replace('.html', '')}-${mode}.png`, fullPage: true });
    await context.close();
  }
}
await browser.close();

if (problems.length) {
  console.log(`✖ test:ui — ${problems.length} problema(s):`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exit(1);
}
console.log(`✔ test:ui — ${Object.keys(PAGE_SECTIONS).length} página(s) em light e dark sem problemas. Capturas em .snaps/`);
