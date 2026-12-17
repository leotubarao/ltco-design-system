/** Seletor Auto/Light/Dark do topo: usa a API do theme-init e marca o botão ativo. */
function syncThemeButtons(): void {
  if (!window.ltcoTheme) return;
  const mode = window.ltcoTheme.get();
  document.querySelectorAll('[data-theme-set]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-theme-set') === mode));
  });
}

export function initThemeToggle(): void {
  document.querySelectorAll('[data-theme-set]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!window.ltcoTheme) return;
      window.ltcoTheme.set(button.getAttribute('data-theme-set') ?? 'auto');
      syncThemeButtons();
    });
  });
  syncThemeButtons();
}
