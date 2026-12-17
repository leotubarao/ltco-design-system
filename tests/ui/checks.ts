import type { Page } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

export type Mode = 'light' | 'dark';

/**
 * Checagens de comportamento por rota. Rodam depois da captura, em light e dark; cada
 * rota decide o que roda em cada modo. Devolvem a lista de problemas (vazia = ok).
 */
export const CHECKS: Record<string, (page: Page, mode: Mode) => Promise<string[]>> = {
  '/': async (page, mode) => {
    if (mode !== 'light') return [];
    const problems: string[] = [];
    await page.click('[data-theme-set="dark"]');
    const state = await page.evaluate(() => ({
      stored: localStorage.getItem('ltco-theme'),
      dark: document.documentElement.classList.contains('dark'),
      pressed: document.querySelector('[data-theme-set="dark"]')?.getAttribute('aria-pressed'),
    }));
    if (state.stored !== 'dark') problems.push(`seletor de tema: localStorage = ${state.stored}, esperado dark`);
    if (!state.dark) problems.push('seletor de tema: <html> sem a classe dark depois de clicar Dark');
    if (state.pressed !== 'true') problems.push('seletor de tema: botão Dark sem aria-pressed="true"');
    return problems;
  },

  '/componentes/': async (page, mode) => {
    if (mode !== 'light') return [];
    const problems: string[] = [];
    const focused = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent?.trim() || '');

    // Toast: o botão põe um aviso na região aria-live; o X do aviso o remove.
    await page.click('[data-toast="toast-salvo"]');
    if ((await page.locator('#toast-region > *').count()) !== 1) problems.push('toast: clicar o botão não pôs 1 aviso em #toast-region');
    await page.click('#toast-region [data-toast-close]').catch(() => problems.push('toast: aviso sem botão de fechar'));
    if ((await page.locator('#toast-region > *').count()) !== 0) problems.push('toast: fechar não removeu o aviso');

    // Switch: clique inverte aria-checked.
    const sw = page.locator('[role="switch"]').first();
    const before = await sw.getAttribute('aria-checked');
    await sw.click();
    if ((await sw.getAttribute('aria-checked')) === before) problems.push('switch: clique não inverteu aria-checked');

    // Abas: End leva a seleção e o foco para a última aba.
    await page.focus('#tab-resumo');
    await page.keyboard.press('End');
    if ((await page.getAttribute('#tab-arquivos', 'aria-selected')) !== 'true') problems.push('abas: End não selecionou #tab-arquivos');
    if ((await focused()) !== 'tab-arquivos') problems.push('abas: End não levou o foco para #tab-arquivos');

    // Diálogo: abre modal, passa no axe aberto, Esc fecha e devolve o foco ao botão.
    await page.click('[data-dialog-open="dlg-excluir"]');
    if (!(await page.$eval('#dlg-excluir', (d) => (d as HTMLDialogElement).open))) problems.push('diálogo: botão não abriu #dlg-excluir');
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).exclude('[data-contrast-demo]').analyze();
    for (const v of axe.violations) problems.push(`diálogo aberto: axe ${v.id} — ${v.help}`);
    await page.keyboard.press('Escape');
    if (await page.$eval('#dlg-excluir', (d) => (d as HTMLDialogElement).open)) problems.push('diálogo: Esc não fechou');
    if ((await page.evaluate(() => document.activeElement?.getAttribute('data-dialog-open'))) !== 'dlg-excluir') problems.push('diálogo: foco não voltou ao botão');

    // Menu: abre focando o 1º item, setas navegam, Esc fecha e devolve o foco.
    const trigger = page.locator('[data-menu] [aria-haspopup="menu"]');
    await trigger.click();
    if ((await trigger.getAttribute('aria-expanded')) !== 'true') problems.push('menu: clique não abriu (aria-expanded)');
    if ((await focused()) !== 'Renomear') problems.push(`menu: foco ao abrir em "${await focused()}", esperado Renomear`);
    await page.keyboard.press('ArrowDown');
    if ((await focused()) !== 'Duplicar') problems.push(`menu: ArrowDown levou o foco a "${await focused()}", esperado Duplicar`);
    await page.keyboard.press('Escape');
    if ((await trigger.getAttribute('aria-expanded')) !== 'false') problems.push('menu: Esc não fechou');
    if (!(await trigger.evaluate((t) => t === document.activeElement))) problems.push('menu: Esc não devolveu o foco ao botão');

    // Tooltip: aparece com foco no botão descrito por ele.
    await page.focus('[aria-describedby="tip-prazo"]');
    await page.waitForTimeout(400);
    const opacity = await page.$eval('#tip-prazo', (t) => getComputedStyle(t).opacity);
    if (opacity !== '1') problems.push(`tooltip: opacidade ${opacity} com foco, esperado 1`);
    return problems;
  },

  '/dados/': async (page, mode) => {
    const problems: string[] = [];
    // Paleta categórica: cada painel lista seus papéis de gráfico com a cor do tema.
    const roles = await page.$$eval('[data-roles]', (panels) => panels.map((p) => [
      (p.getAttribute('data-roles') ?? '').split(/\s*,\s*/).length,
      (p.querySelector('[data-role-list]') ?? p).querySelectorAll('li').length,
    ]));
    for (const [want, got] of roles) if (want !== got) problems.push(`paleta: ${got} de ${want} papéis listados`);
    if (mode !== 'light') return problems;
    if ((await page.locator('.chart-plot').count()) < 2) return [...problems, 'gráficos não desenhados (.chart-plot ausente)'];

    const tooltip = (n: number) => page.$$eval('.chart-plot', (plots, i) => {
      const tip = plots[i]?.querySelector<HTMLElement>('.chart-tooltip');
      return tip && !tip.hidden ? (tip.textContent ?? '').replace(/\s+/g, ' ') : null;
    }, n);

    // Linha: teclado percorre os meses; julho mostra os três canais.
    await page.focus('.chart-plot >> nth=0');
    await page.keyboard.press('Home');
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
    const line = await tooltip(0);
    for (const want of ['jul', '17.600', '14.100', '5.200']) if (!line?.includes(want)) problems.push(`gráfico de linha: tooltip "${line}" sem ${want}`);
    const rows = await page.locator('.chart-table').first().locator('tbody tr').count();
    if (rows !== 12) problems.push(`gráfico de linha: tabela com ${rows} linha(s), esperado 12`);

    // Colunas: Home + → mostra Sistemas nos dois anos.
    await page.focus('.chart-plot >> nth=1');
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    const bars = await tooltip(1);
    for (const want of ['Sistemas', '820', '610']) if (!bars?.includes(want)) problems.push(`gráfico de colunas: tooltip "${bars}" sem ${want}`);

    // Sparklines desenhadas.
    const sparks = await page.$$eval('[data-sparkline]', (all) => all.map((s) => !!s.querySelector('svg')));
    if (!sparks.length || sparks.some((ok) => !ok)) problems.push('sparkline sem SVG');

    // Redimensionar redesenha o gráfico na nova largura.
    const width = () => page.$eval('.chart-plot svg', (svg) => svg.getAttribute('width'));
    const before = await width();
    await page.setViewportSize({ width: 900, height: 900 });
    await page.waitForTimeout(300);
    if ((await width()) === before) problems.push(`gráfico de linha: largura ${before} não mudou com a janela em 900px`);
    return problems;
  },

  '/slides/': async (page, mode) => {
    if (mode !== 'light') return [];
    const problems: string[] = [];
    const fit = await page.$eval('[data-slide]', (vp) => {
      const slide = vp.firstElementChild as HTMLElement | null;
      const scale = Number(slide?.style.transform.match(/scale\(([\d.]+)\)/)?.[1]);
      return { scale, want: vp.clientWidth / 1920 };
    });
    if (!(Math.abs(fit.scale - fit.want) < 0.001)) problems.push(`slide: escala ${fit.scale}, esperado ${fit.want.toFixed(4)}`);
    await page.click('[data-grid-toggle]');
    if ((await page.getAttribute('[data-grid-toggle]', 'aria-pressed')) !== 'true') problems.push('grid: botão sem aria-pressed="true"');
    if (!(await page.$eval('[data-slides]', (s) => s.classList.contains('show-grid')))) problems.push('grid: [data-slides] sem a classe show-grid');
    return problems;
  },

  '/fundamentos/': async (page, mode) => {
    const problems: string[] = [];
    // RF5: temas aninhados (.dark > .theme-electric > .theme-signal) seguem o tema mais próximo.
    const nested = await page.$eval('[data-test="nested-fg"]', (el) => ({
      color: getComputedStyle(el).color,
      varFg: getComputedStyle(el).getPropertyValue('--color-fg').trim().toUpperCase(),
    })).catch(() => null);
    if (nested?.color !== 'rgb(32, 32, 39)') problems.push(`RF5 temas aninhados — esperado rgb(32, 32, 39), obtido ${nested?.color}`);
    if (nested?.varFg !== '#202027') problems.push(`var(--color-fg) em tema aninhado — esperado #202027, obtido ${nested?.varFg}`);
    await page.focus('[data-test="nested-focus"]');
    const ring = await page.$eval('[data-test="nested-focus"]', (el) => (el.matches(':focus-visible') ? getComputedStyle(el).outlineColor : 'sem :focus-visible')).catch(() => null);
    if (ring !== 'rgb(252, 232, 3)') problems.push(`foco em tema aninhado — esperado rgb(252, 232, 3), obtido ${ring}`);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

    // Conteúdo calculado no navegador: rampas, papéis, contraste dos pares e métricas de tipo.
    const computed = await page.evaluate(() => ({
      ramps: [...document.querySelectorAll('[data-ramp]')].map((r) => [r.getAttribute('data-ramp'), r.querySelectorAll('.swatch-chip').length] as const),
      ratios: [...document.querySelectorAll('[data-ratio]')].map((r) => r.textContent ?? ''),
      typeMeta: [...document.querySelectorAll('[data-type-meta]')].map((m) => m.textContent ?? ''),
      roles: [...document.querySelectorAll('[data-roles]')].map((p) => [
        (p.getAttribute('data-roles') ?? '').split(/\s*,\s*/).length,
        (p.querySelector('[data-role-list]') ?? p).querySelectorAll('li').length,
      ] as const),
      demos: [...document.querySelectorAll('[data-demo]')].map((d) => [d.id, d.classList.contains('is-playing')] as const),
    }));
    for (const [name, chips] of computed.ramps) if (chips < 11) problems.push(`rampa ${name}: ${chips} amostra(s), esperado ≥ 11`);
    if (!computed.ratios.length) problems.push('nenhum [data-ratio] na página');
    for (const r of computed.ratios) if (!/^\d+\.\d{2}:1$/.test(r)) problems.push(`contraste "${r}" fora do formato N.NN:1`);
    if (computed.typeMeta.some((t) => !t.trim())) problems.push('[data-type-meta] vazio');
    for (const [want, got] of computed.roles) if (want !== got) problems.push(`papéis: ${got} de ${want} listados`);
    for (const [id, playing] of computed.demos) if (!playing) problems.push(`demo #${id} não tocou ao carregar`);

    if (mode === 'light') {
      await page.click('[data-replay="demo-marca"]');
      const typed = await page.waitForFunction(() => {
        const out = document.querySelector('#demo-marca [data-type-out]');
        return out && out.textContent === document.querySelector('#demo-marca [data-type-on]')?.getAttribute('data-type-on');
      }, null, { timeout: 5000 }).then(() => true, () => false);
      if (!typed) problems.push('replay de #demo-marca não redigitou o texto');
    }
    return problems;
  },
};
