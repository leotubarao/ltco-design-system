import type { RampSpec } from './color.ts';

/** Passos padrão de toda rampa (como no Tailwind). */
export const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

const CARBON_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '850', '900', '950'];

// Curvas-base para os matizes extras (lightness e croma OKLCH por passo).
const EXTRA_L = { 50: 0.975, 100: 0.94, 200: 0.885, 300: 0.81, 400: 0.72, 500: 0.63, 600: 0.55, 700: 0.47, 800: 0.4, 900: 0.34, 950: 0.26 };
const EXTRA_C = { 50: 0.02, 100: 0.045, 200: 0.09, 300: 0.14, 400: 0.18, 500: 0.2, 600: 0.2, 700: 0.18, 800: 0.15, 900: 0.12, 950: 0.08 };
const extra = (hue: number): RampSpec => ({ steps: STEPS, lightness: EXTRA_L, chroma: EXTRA_C, hue, anchors: {} });

/** Especificação de cada rampa. Âncoras oficiais nunca são recalculadas. */
export const RAMP_SPECS: Record<string, RampSpec> = {
  electric: {
    steps: STEPS,
    lightness: { 50: 0.97, 100: 0.93, 200: 0.87, 300: 0.78, 400: 0.68, 500: 0.56, 700: 0.38, 800: 0.32, 900: 0.26, 950: 0.2 },
    chroma: { 50: 0.02, 100: 0.045, 200: 0.08, 300: 0.13, 400: 0.19, 500: 0.25, 700: 0.22, 800: 0.18, 900: 0.13, 950: 0.09 },
    hue: 266,
    anchors: { 600: '#1818E8' },
  },
  signal: {
    steps: STEPS,
    lightness: { 50: 0.99, 100: 0.975, 200: 0.955, 400: 0.86, 500: 0.78, 600: 0.68, 700: 0.57, 800: 0.47, 900: 0.39, 950: 0.28 },
    chroma: { 50: 0.04, 100: 0.08, 200: 0.13, 400: 0.18, 500: 0.17, 600: 0.16, 700: 0.14, 800: 0.12, 900: 0.1, 950: 0.07 },
    hue: { 50: 104, 100: 104, 200: 104, 400: 98, 500: 90, 600: 80, 700: 72, 800: 68, 900: 66, 950: 64 },
    anchors: { 300: '#FCE803' },
  },
  carbon: {
    steps: CARBON_STEPS,
    lightness: { 50: 0.985, 200: 0.92, 300: 0.86, 400: 0.71, 500: 0.56, 600: 0.45, 700: 0.37, 800: 0.31, 850: 0.275 },
    chroma: { 50: 0.004, 200: 0.01, 300: 0.012, 400: 0.012, 500: 0.012, 600: 0.013, 700: 0.013, 800: 0.013, 850: 0.013 },
    hue: 285,
    anchors: { 100: '#F3F4F8', 900: '#202027', 950: '#161619' },
  },
  red: extra(25),
  orange: extra(52),
  green: extra(150),
  cyan: extra(215),
  violet: extra(295),
  pink: extra(350),
};

/** Passos de uma rampa, em ordem do mais claro ao mais escuro. */
export function stepsFor(name: string): string[] {
  return RAMP_SPECS[name].steps;
}
