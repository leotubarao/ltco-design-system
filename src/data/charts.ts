import type { ChartData } from '../scripts/lib/chart-scale.ts';

/** Visitas por canal, por mês, em 2026 (dados de exemplo). */
export const visitas: ChartData = {
  labels: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  series: [
    { name: 'Busca orgânica', values: [12400, 13100, 14800, 14200, 16900, 18300, 17600, 19800, 21400, 22900, 24100, 26300] },
    { name: 'Redes sociais', values: [8200, 9400, 8900, 11200, 10600, 12800, 14100, 13300, 15600, 16200, 17900, 18400] },
    { name: 'Indicação', values: [3100, 3400, 3900, 4200, 4100, 4800, 5200, 5600, 5900, 6400, 6800, 7300] },
  ],
};

/** Horas por tipo de projeto, 2026 e 2025 (dados de exemplo). */
export const horas: ChartData = {
  labels: ['Sites', 'Sistemas', 'Apps', 'Manutenção', 'Design', 'Consultoria'],
  series: [
    { name: '2026', values: [480, 820, 340, 240, 260, 140] },
    { name: '2025', values: [420, 610, 180, 260, 210, 90] },
  ],
};
