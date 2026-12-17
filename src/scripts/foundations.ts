import { contrast, parseRgb, resolveColor, toHex } from './lib/color.ts';
import type { Rgb } from './lib/color.ts';
import { el } from './lib/dom.ts';

const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '850', '900', '950'];
const OFFICIAL = new Set(['electric-600', 'signal-300', 'carbon-900', 'carbon-100', 'carbon-950']);
const WHITE: Rgb = [255, 255, 255];
const CARBON: Rgb = [32, 32, 39];

/** `[data-ramp="nome"]`: uma amostra por passo existente, com hex e contraste sobre branco e carbono. */
export function initRamps(): void {
  document.querySelectorAll('[data-ramp]').forEach((ramp) => {
    const name = ramp.getAttribute('data-ramp');
    const rootStyle = getComputedStyle(document.documentElement);
    for (const step of STEPS) {
      const token = `${name}-${step}`;
      if (!rootStyle.getPropertyValue(`--color-${token}`).trim()) continue;
      const rgb = resolveColor(`var(--color-${token})`);
      if (!rgb) continue;
      const official = OFFICIAL.has(token);
      const chip = el('div', { class: `swatch-chip${official ? ' swatch-official' : ''}`, style: `background: var(--color-${token})`, 'aria-hidden': 'true' });
      const meta = el('div', { class: 'swatch-meta' }, [
        el('b', { text: step + (official ? ' · oficial' : '') }),
        el('br'),
        document.createTextNode(toHex(rgb)),
        el('br'),
        document.createTextNode(`W ${contrast(rgb, WHITE).toFixed(2)}`),
        el('br'),
        document.createTextNode(`C ${contrast(rgb, CARBON).toFixed(2)}`),
      ]);
      ramp.appendChild(el('div', { title: token }, [chip, meta]));
    }
  });
}

/** `[data-roles="a, b"]`: lista cada papel com a cor que ele assume no tema do painel. */
export function initRoles(): void {
  document.querySelectorAll('[data-roles]').forEach((panel) => {
    const list = panel.querySelector('[data-role-list]') ?? panel;
    for (const role of (panel.getAttribute('data-roles') ?? '').split(/\s*,\s*/)) {
      const rgb = resolveColor(`var(--ltco-${role})`, panel);
      if (!rgb) continue;
      list.appendChild(el('li', { class: 'flex items-center gap-3 py-1' }, [
        el('span', { class: 'size-6 shrink-0 rounded-sm border border-border', style: `background: var(--ltco-${role})`, 'aria-hidden': 'true' }),
        el('span', { class: 'min-w-0 flex-1 truncate font-mono text-xs', text: role }),
        el('span', { class: 'font-mono text-xs text-fg-muted', text: toHex(rgb) }),
      ]));
    }
  });
}

/** `[data-pair]`: escreve em `[data-ratio]` o contraste real entre o texto e o fundo computados. */
export function initPairs(): void {
  document.querySelectorAll('[data-pair]').forEach((tile) => {
    const out = tile.querySelector('[data-ratio]');
    const cs = getComputedStyle(tile);
    const fg = parseRgb(cs.color);
    const bg = parseRgb(cs.backgroundColor);
    if (out && fg && bg) out.textContent = `${contrast(fg, bg).toFixed(2)}:1`;
  });
}

function fillTypeMeta(): void {
  document.querySelectorAll('[data-type-sample]').forEach((sample) => {
    const meta = sample.parentElement?.querySelector('[data-type-meta]');
    if (!meta) return;
    const cs = getComputedStyle(sample);
    const family = /Mono/.test(cs.fontFamily) ? 'Plex Mono' : 'Plex Sans';
    meta.textContent = [family, `${cs.fontSize} / ${cs.lineHeight}`, cs.fontWeight].join(' · ');
  });
}

/** `[data-type-meta]`: família, tamanho/entrelinha e peso computados da amostra; refaz quando as fontes carregam. */
export function initTypeMeta(): void {
  fillTypeMeta();
  document.fonts?.ready.then(fillTypeMeta);
}
