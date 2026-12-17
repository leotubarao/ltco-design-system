/** Dados de um gráfico: rótulos do eixo X e uma lista de séries com um valor por rótulo. */
export type ChartData = { labels: string[]; series: { name: string; values: number[] }[] };

export const numberFmt = new Intl.NumberFormat('pt-BR');
export const compactFmt = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

/** Teto "redondo" do eixo: passo de 1, 2, 2,5 ou 5 × 10^n; entre 4 e 6 marcas, o teto mais justo. */
export function niceScale(max: number): { step: number; max: number } {
  let best: { step: number; max: number } | undefined;
  for (const ticks of [4, 5, 6]) {
    const raw = max / ticks;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).filter((s) => s >= raw)[0];
    if (!best || step * ticks < best.max) best = { step, max: step * ticks };
  }
  return best!;
}

/** Rótulo de marca do eixo Y: compacto ("30 mil") quando o eixo passa de 10 mil. */
export function tickLabel(value: number, axisMax: number): string {
  return axisMax >= 10000 ? compactFmt.format(value) : numberFmt.format(value);
}
