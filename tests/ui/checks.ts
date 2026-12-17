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
};
