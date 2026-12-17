import type { Page } from 'playwright';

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
