/* Gráficos SVG desenhados no navegador a partir dos dados da página.
 * Cores por classe (stroke-chart-N / fill-chart-N): o Tailwind resolve no tema do elemento. */
import { niceScale, numberFmt, tickLabel } from './lib/chart-scale.ts';
import type { ChartData } from './lib/chart-scale.ts';
import { el } from './lib/dom.ts';

const SVGNS = 'http://www.w3.org/2000/svg';
const STROKE = ['stroke-chart-1', 'stroke-chart-2', 'stroke-chart-3', 'stroke-chart-4', 'stroke-chart-5', 'stroke-chart-6', 'stroke-chart-7', 'stroke-chart-8'];
const FILL = ['fill-chart-1', 'fill-chart-2', 'fill-chart-3', 'fill-chart-4', 'fill-chart-5', 'fill-chart-6', 'fill-chart-7', 'fill-chart-8'];
const BG = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5', 'bg-chart-6', 'bg-chart-7', 'bg-chart-8'];
const M = { top: 12, right: 16, bottom: 28, left: 52 };
const CHART_H = 280;

type Kind = 'line' | 'bar';
type TooltipRow = { index: number; name: string; value: number };
interface ChartState {
  tip: HTMLElement;
  current: number;
  count: number;
  show(i: number): void;
  hide(): void;
  indexAt(px: number): number;
}

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVGNS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (parent) parent.appendChild(node);
  return node;
}

function buildLegend(series: ChartData['series'], kind: Kind): HTMLElement {
  const legend = el('ul', { class: 'mb-stack-sm flex flex-wrap gap-x-4 gap-y-1 type-body-sm text-fg' });
  series.forEach((s, i) => {
    const key = kind === 'line'
      ? el('span', { class: `h-0.5 w-3 rounded-full ${BG[i]}`, 'aria-hidden': 'true' })
      : el('span', { class: `size-2.5 rounded-xs ${BG[i]}`, 'aria-hidden': 'true' });
    const item = el('li', { class: 'flex items-center gap-2' }, [key]);
    item.appendChild(document.createTextNode(s.name));
    legend.appendChild(item);
  });
  return legend;
}

function buildTable(data: ChartData, caption: string): HTMLElement {
  const head = el('tr', {}, [el('th', { scope: 'col', text: '' })]);
  data.series.forEach((s) => head.appendChild(el('th', { scope: 'col', class: 'text-right', text: s.name })));
  const body = el('tbody');
  data.labels.forEach((label, i) => {
    const row = el('tr', {}, [el('th', { scope: 'row', class: 'text-left font-normal', text: label })]);
    data.series.forEach((s) => row.appendChild(el('td', { class: 'text-right font-mono tabular-nums', text: numberFmt.format(s.values[i]) })));
    body.appendChild(row);
  });
  const table = el('table', { class: 'ref-table chart-table' }, [el('caption', { class: 'sr-only', text: caption }), el('thead', {}, [head]), body]);
  return el('details', { class: 'mt-stack-sm' }, [
    el('summary', { class: 'cursor-pointer type-label-md text-fg-muted hover:text-fg', text: 'Ver dados em tabela' }),
    el('div', { class: 'mt-2 overflow-x-auto' }, [table]),
  ]);
}

function showTooltip(tip: HTMLElement, plot: HTMLElement, title: string, rows: TooltipRow[], x: number, y: number): void {
  tip.textContent = '';
  tip.appendChild(el('p', { class: 'mb-1 font-mono text-xs text-fg-muted', text: title }));
  for (const r of rows) {
    tip.appendChild(el('p', { class: 'flex items-center gap-2' }, [
      el('span', { class: `h-0.5 w-3 rounded-full ${BG[r.index]}`, 'aria-hidden': 'true' }),
      el('b', { class: 'font-mono font-medium tabular-nums text-fg', text: numberFmt.format(r.value) }),
      el('span', { class: 'text-fg-muted', text: r.name }),
    ]));
  }
  tip.hidden = false;
  const w = tip.offsetWidth;
  const left = x + 12 + w > plot.clientWidth ? x - 12 - w : x + 12;
  tip.style.left = `${Math.max(0, left)}px`;
  tip.style.top = `${Math.max(0, y)}px`;
}

const rowsAt = (data: ChartData, i: number): TooltipRow[] => data.series.map((s, si) => ({ index: si, name: s.name, value: s.values[i] }));
const seriesMax = (data: ChartData) => Math.max(...data.series.map((s) => Math.max(...s.values)));

/** Grade horizontal e rótulos do eixo Y. */
function drawGrid(svg: SVGSVGElement, W: number, y: (v: number) => number, scale: { step: number; max: number }): void {
  for (let t = 0; t <= scale.max; t += scale.step) {
    svgEl('line', { x1: M.left, x2: W - M.right, y1: y(t), y2: y(t), class: 'stroke-border', 'stroke-width': 1 }, svg);
    svgEl('text', { x: M.left - 8, y: y(t), dy: '0.32em', 'text-anchor': 'end', class: 'fill-fg-muted font-mono text-[11px]' }, svg).textContent = tickLabel(t, scale.max);
  }
}

function drawLine(plot: HTMLElement, data: ChartData, state: ChartState): void {
  const W = plot.clientWidth;
  const pw = W - M.left - M.right;
  const ph = CHART_H - M.top - M.bottom;
  const n = data.labels.length;
  const scale = niceScale(seriesMax(data));
  const x = (i: number) => M.left + (i * pw) / (n - 1);
  const y = (v: number) => M.top + ph * (1 - v / scale.max);
  const svg = svgEl('svg', { width: W, height: CHART_H, viewBox: `0 0 ${W} ${CHART_H}`, 'aria-hidden': 'true', class: 'block overflow-visible' });
  drawGrid(svg, W, y, scale);
  const every = pw / n < 40 ? 2 : 1;
  data.labels.forEach((label, i) => {
    if (i % every) return;
    svgEl('text', { x: x(i), y: CHART_H - 8, 'text-anchor': 'middle', class: 'fill-fg-muted font-mono text-[11px]' }, svg).textContent = label;
  });
  const cross = svgEl('line', { y1: M.top, y2: M.top + ph, class: 'stroke-border-strong', 'stroke-width': 1, visibility: 'hidden' }, svg);
  const dots = data.series.map((s, si) => {
    const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
    svgEl('path', { d, fill: 'none', class: STROKE[si], 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    svgEl('circle', { cx: x(n - 1), cy: y(s.values[n - 1]), r: 4, class: `${FILL[si]} stroke-surface`, 'stroke-width': 2 }, svg);
    return svgEl('circle', { r: 4, class: `${FILL[si]} stroke-surface`, 'stroke-width': 2, visibility: 'hidden' }, svg);
  });
  plot.replaceChildren(svg, state.tip);
  state.count = n;
  state.show = (i) => {
    cross.setAttribute('x1', String(x(i)));
    cross.setAttribute('x2', String(x(i)));
    cross.setAttribute('visibility', 'visible');
    dots.forEach((dot, si) => {
      dot.setAttribute('cx', String(x(i)));
      dot.setAttribute('cy', String(y(data.series[si].values[i])));
      dot.setAttribute('visibility', 'visible');
    });
    showTooltip(state.tip, plot, data.labels[i], rowsAt(data, i), x(i), M.top);
  };
  state.hide = () => {
    cross.setAttribute('visibility', 'hidden');
    dots.forEach((dot) => dot.setAttribute('visibility', 'hidden'));
    state.tip.hidden = true;
  };
  state.indexAt = (px) => Math.max(0, Math.min(n - 1, Math.round(((px - M.left) / pw) * (n - 1))));
}

function drawBars(plot: HTMLElement, data: ChartData, state: ChartState): void {
  const W = plot.clientWidth;
  const pw = W - M.left - M.right;
  const ph = CHART_H - M.top - M.bottom;
  const n = data.labels.length;
  const m = data.series.length;
  const GAP = 2;
  const scale = niceScale(seriesMax(data));
  const y = (v: number) => M.top + ph * (1 - v / scale.max);
  const band = pw / n;
  const barW = Math.min(24, (band * 0.7 - GAP * (m - 1)) / m);
  const groupW = barW * m + GAP * (m - 1);
  const svg = svgEl('svg', { width: W, height: CHART_H, viewBox: `0 0 ${W} ${CHART_H}`, 'aria-hidden': 'true', class: 'block overflow-visible' });
  drawGrid(svg, W, y, scale);
  const groups = data.labels.map((label, i) => {
    const g = svgEl('g', { class: 'transition-opacity duration-fast ease-standard' }, svg);
    const x0 = M.left + band * i + (band - groupW) / 2;
    data.series.forEach((s, si) => {
      const bx = x0 + si * (barW + GAP);
      const top = y(s.values[i]);
      const base = y(0);
      const r = Math.min(4, (base - top) / 2, barW / 2);
      // topo arredondado em 4px, base reta na linha de base
      const d = `M${bx} ${base}V${top + r}Q${bx} ${top} ${bx + r} ${top}H${bx + barW - r}Q${bx + barW} ${top} ${bx + barW} ${top + r}V${base}Z`;
      svgEl('path', { d, class: FILL[si] }, g);
    });
    svgEl('text', { x: M.left + band * i + band / 2, y: CHART_H - 8, 'text-anchor': 'middle', class: 'fill-fg-muted font-mono text-[11px]' }, svg).textContent = label;
    return g;
  });
  svgEl('line', { x1: M.left, x2: W - M.right, y1: y(0), y2: y(0), class: 'stroke-border-strong', 'stroke-width': 1 }, svg);
  plot.replaceChildren(svg, state.tip);
  state.count = n;
  state.show = (i) => {
    groups.forEach((g, gi) => { g.style.opacity = gi === i ? '1' : '0.45'; });
    const top = Math.min(...data.series.map((s) => y(s.values[i])));
    showTooltip(state.tip, plot, data.labels[i], rowsAt(data, i), M.left + band * i + band / 2 + groupW / 2, Math.max(M.top, top - 8));
  };
  state.hide = () => {
    groups.forEach((g) => { g.style.opacity = '1'; });
    state.tip.hidden = true;
  };
  state.indexAt = (px) => Math.max(0, Math.min(n - 1, Math.floor((px - M.left) / band)));
}

const KEYS: Record<string, (s: ChartState) => number> = {
  ArrowRight: (s) => s.current + 1,
  ArrowLeft: (s) => s.current - 1,
  Home: () => 0,
  End: (s) => s.count - 1,
};

/** `[data-chart="line|bar"]` com um `<script type="application/json">` filho: legenda, SVG, tooltip, teclado e tabela. */
export function initCharts(): void {
  document.querySelectorAll<HTMLElement>('[data-chart]').forEach((host) => {
    const source = host.querySelector('script[type="application/json"]');
    if (!source) return;
    const data = JSON.parse(source.textContent ?? '') as ChartData;
    const kind: Kind = host.getAttribute('data-chart') === 'bar' ? 'bar' : 'line';
    const draw = kind === 'bar' ? drawBars : drawLine;
    const label = host.getAttribute('data-label') || 'Gráfico';
    const plot = el('div', {
      class: 'chart-plot relative', tabindex: '0', role: 'group',
      'aria-label': `${label}. Use as setas para percorrer os valores.`,
    });
    const state: ChartState = {
      tip: el('div', { class: 'chart-tooltip', hidden: '', 'aria-live': 'polite' }),
      current: -1, count: 0, show: () => {}, hide: () => {}, indexAt: () => 0,
    };
    if (data.series.length > 1) host.appendChild(buildLegend(data.series, kind));
    host.appendChild(plot);
    host.appendChild(buildTable(data, label));
    draw(plot, data, state);
    const at = (i: number) => { state.current = i; state.show(i); };
    plot.addEventListener('pointermove', (event) => {
      const box = plot.getBoundingClientRect();
      at(state.indexAt(event.clientX - box.left));
    });
    plot.addEventListener('pointerleave', () => { if (document.activeElement !== plot) state.hide(); });
    plot.addEventListener('focus', () => at(state.current < 0 ? state.count - 1 : state.current));
    plot.addEventListener('blur', () => state.hide());
    plot.addEventListener('keydown', (event) => {
      const move = KEYS[event.key];
      if (!move) return;
      event.preventDefault();
      at(Math.max(0, Math.min(state.count - 1, move(state))));
    });
    if ('ResizeObserver' in window) {
      let lastW = 0;
      new ResizeObserver(() => {
        if (plot.clientWidth === lastW) return;
        lastW = plot.clientWidth;
        draw(plot, data, state);
        state.tip.hidden = true;
      }).observe(plot);
    }
  });
}

/** Sparkline de KPI (`data-sparkline="1,2,3"`): linha discreta, ponto do período atual na cor da série 1. */
export function initSparklines(): void {
  document.querySelectorAll('[data-sparkline]').forEach((host) => {
    const values = (host.getAttribute('data-sparkline') ?? '').split(',').map(Number);
    const W = 96;
    const H = 28;
    const P = 4;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const x = (i: number) => P + (i * (W - 2 * P)) / (values.length - 1);
    const y = (v: number) => P + (H - 2 * P) * (1 - (v - min) / (max - min || 1));
    const svg = svgEl('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    svgEl('path', { d: values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' '), fill: 'none', class: 'stroke-border-strong', 'stroke-width': 1.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    svgEl('circle', { cx: x(values.length - 1), cy: y(values[values.length - 1]), r: 3, class: 'fill-chart-1' }, svg);
    host.replaceChildren(svg);
  });
}
