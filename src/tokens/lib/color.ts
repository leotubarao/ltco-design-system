import { converter, formatHex, parse, toGamut, wcagContrast } from 'culori';
import type { Color, Oklch } from 'culori';

/** Especificação de uma rampa (ver ramps.ts). */
export interface RampSpec {
  steps: string[];
  lightness: Record<string, number>;
  chroma: number | Record<string, number>;
  hue: number | Record<string, number>;
  anchors?: Record<string, string>;
}

const toOklch = converter('oklch');
const mapToSrgb = toGamut('rgb', 'oklch');

/** Converte qualquer cor CSS para `#RRGGBB` maiúsculo. */
export function toHex(color: string | Color): string {
  const parsed = typeof color === 'string' ? parse(color) : color;
  if (!parsed) throw new Error(`Cor inválida: ${color}`);
  return formatHex(parsed).toUpperCase();
}

/** Razão de contraste WCAG 2.x entre duas cores. */
export function contrastRatio(a: string | Color, b: string | Color): number {
  return wcagContrast(toHex(a), toHex(b));
}

/** Componentes OKLCH de uma cor (l 0–1, c, h em graus). */
export function oklchOf(color: string | Color): { l: number; c: number; h: number } {
  const { l, c, h } = toOklch(toHex(color)) as Oklch;
  return { l, c, h: h ?? 0 };
}

const pick = (value: number | Record<string, number>, step: string): number => (typeof value === 'number' ? value : value[step]);

/**
 * Gera uma rampa: âncoras saem exatas; demais passos vêm de oklch(l c h)
 * mapeado para o sRGB preservando matiz (redução de croma).
 * Devolve passo → #RRGGBB.
 */
export function makeRamp(spec: RampSpec): Record<string, string> {
  const ramp: Record<string, string> = {};
  for (const step of spec.steps) {
    if (spec.anchors?.[step]) {
      ramp[step] = toHex(spec.anchors[step]);
      continue;
    }
    const color: Oklch = { mode: 'oklch', l: spec.lightness[step], c: pick(spec.chroma, step), h: pick(spec.hue, step) };
    ramp[step] = toHex(mapToSrgb(color));
  }
  return ramp;
}
