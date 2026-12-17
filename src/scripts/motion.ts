const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const timers = new WeakMap<Element, number>();

/** Digita o texto de `data-type-on` em `[data-type-out]` (direto, sem animação, com movimento reduzido). */
function typeOn(target: Element): void {
  const text = target.getAttribute('data-type-on') ?? '';
  const out = target.querySelector('[data-type-out]');
  if (!out) return;
  clearInterval(timers.get(target));
  if (reduceMotion) { out.textContent = text; return; }
  let i = 0;
  out.textContent = '';
  const timer = window.setInterval(() => {
    i += 1;
    out.textContent = text.slice(0, i);
    if (i >= text.length) clearInterval(timer);
  }, 40);
  timers.set(target, timer);
}

function play(group: HTMLElement): void {
  group.classList.remove('is-playing');
  void group.offsetWidth; // reinicia as animações CSS
  group.classList.add('is-playing');
  group.querySelectorAll('[data-type-on]').forEach(typeOn);
}

/** `[data-demo]` toca ao carregar; `[data-replay="id"]` toca de novo o grupo indicado. */
export function initReplay(): void {
  document.querySelectorAll<HTMLElement>('[data-demo]').forEach(play);
  document.querySelectorAll('[data-replay]').forEach((button) => {
    button.addEventListener('click', () => {
      const group = document.getElementById(button.getAttribute('data-replay') ?? '');
      if (group) play(group);
    });
  });
}
