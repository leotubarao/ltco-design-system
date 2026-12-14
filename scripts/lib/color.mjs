import { converter, formatHex, parse, toGamut, wcagContrast } from 'culori';

const toOklch = converter('oklch');
const mapToSrgb = toGamut('rgb', 'oklch');

/** Converte qualquer cor CSS para `#RRGGBB` maiúsculo. */
export function toHex(color) {
  const parsed = typeof color === 'string' ? parse(color) : color;
  if (!parsed) throw new Error(`Cor inválida: ${color}`);
  return formatHex(parsed).toUpperCase();
}

/** Razão de contraste WCAG 2.x entre duas cores. */
export function contrastRatio(a, b) {
  return wcagContrast(toHex(a), toHex(b));
}

/** Componentes OKLCH de uma cor (l 0–1, c, h em graus). */
export function oklchOf(color) {
  const { l, c, h } = toOklch(toHex(color));
  return { l, c, h: h ?? 0 };
}

const pick = (value, step) => (typeof value === 'number' ? value : value[step]);

/**
 * Gera uma rampa: âncoras saem exatas; demais passos vêm de oklch(l c h)
 * mapeado para o sRGB preservando matiz (redução de croma).
 * @returns {Record<string,string>} passo → #RRGGBB
 */
export function makeRamp(spec) {
  const ramp = {};
  for (const step of spec.steps) {
    if (spec.anchors?.[step]) {
      ramp[step] = toHex(spec.anchors[step]);
      continue;
    }
    const color = { mode: 'oklch', l: spec.lightness[step], c: pick(spec.chroma, step), h: pick(spec.hue, step) };
    ramp[step] = toHex(mapToSrgb(color));
  }
  return ramp;
}
