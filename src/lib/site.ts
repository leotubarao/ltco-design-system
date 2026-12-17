/** Endereço público do site: GitHub Pages da conta. */
export const SITE = 'https://leotubarao.github.io';

/** Caminho do site dentro do endereço: o nome do repositório (sem barra no fim). */
export const BASE = '/ltco-design-system';

/** Link interno com o caminho do site: `url('/fundamentos/')` → `/ltco-design-system/fundamentos/`. */
export function url(path: string): string {
  return BASE + path;
}
