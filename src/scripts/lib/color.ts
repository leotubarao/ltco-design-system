import { el } from './dom.ts';

export type Rgb = [number, number, number];

/** Lê `rgb()`/`rgba()` (como o getComputedStyle devolve); `null` se não for uma cor rgb. */
export function parseRgb(value: string): Rgb | null {
  const m = String(value).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  return m ? [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3])] : null;
}

/** `[r, g, b]` → `#RRGGBB`. */
export function toHex(rgb: Rgb): string {
  return `#${rgb.map((c) => `0${c.toString(16)}`.slice(-2)).join('').toUpperCase()}`;
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razão de contraste WCAG 2.x. */
export function contrast(a: Rgb, b: Rgb): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

let probe: HTMLSpanElement | undefined;

/** Resolve uma cor CSS (inclusive `var()`) para `[r, g, b]` com um elemento de prova dentro de `scope`. */
export function resolveColor(css: string, scope: Element = document.body): Rgb | null {
  probe ??= el('span', { 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0;overflow:hidden' });
  scope.appendChild(probe);
  probe.style.color = '';
  probe.style.color = css;
  const rgb = parseRgb(getComputedStyle(probe).color);
  probe.remove();
  return rgb;
}
