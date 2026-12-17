/** Escala cada frame de 1920×1080 (`[data-slide]`) para a largura disponível. */
function fit(viewport: HTMLElement): void {
  const slide = viewport.firstElementChild as HTMLElement | null;
  if (slide) slide.style.transform = `scale(${viewport.clientWidth / 1920})`;
}

/** Slides: escala responsiva e o botão que mostra margens e grid (`[data-grid-toggle]`). */
export function initSlides(): void {
  document.querySelectorAll<HTMLElement>('[data-slide]').forEach((viewport) => {
    fit(viewport);
    if ('ResizeObserver' in window) new ResizeObserver(() => fit(viewport)).observe(viewport);
  });
  document.querySelectorAll('[data-grid-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const on = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? 'Esconder margens e grid' : 'Mostrar margens e grid';
      button.closest('[data-slides]')?.classList.toggle('show-grid', on);
    });
  });
}
