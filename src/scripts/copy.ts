/** Botões `[data-copy="id"]`: copiam o texto do elemento indicado. */
export function initCopy(): void {
  document.querySelectorAll<HTMLElement>('[data-copy]').forEach((button) => {
    button.addEventListener('click', () => {
      const source = document.getElementById(button.getAttribute('data-copy') ?? '');
      if (!source || !navigator.clipboard) return;
      navigator.clipboard.writeText(source.textContent ?? '').then(() => {
        const label = button.textContent;
        button.textContent = 'Copiado';
        setTimeout(() => { button.textContent = label; }, 1500);
      }, () => { /* sem permissão de área de transferência */ });
    });
  });
}
