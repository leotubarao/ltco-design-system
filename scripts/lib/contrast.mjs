import { contrastRatio } from './color.mjs';
import { THEMES, ROLES, CHART_ROLES, REQUIRED_PAIRS } from './roles.mjs';

/** Papéis de cor ausentes em `tokens.colors` (ex.: 'dark-ring'). */
export function missingRoles(tokens) {
  const colors = tokens.colors ?? {};
  const expected = [
    ...THEMES.flatMap((t) => ROLES.map((r) => `${t}-${r}`)),
    ...['light', 'dark'].flatMap((t) => CHART_ROLES.map((r) => `${t}-${r}`)),
  ];
  return expected.filter((key) => !(key in colors));
}

/** Pares obrigatórios abaixo do mínimo. Papéis ausentes são ignorados aqui (ver missingRoles). */
export function checkContrast(tokens) {
  const colors = tokens.colors ?? {};
  const failures = [];
  for (const { fg, bg, min, themes } of REQUIRED_PAIRS) {
    for (const theme of themes) {
      const a = colors[`${theme}-${fg}`];
      const b = colors[`${theme}-${bg}`];
      if (!a || !b) continue;
      const ratio = contrastRatio(a, b);
      if (ratio < min) failures.push({ theme, fg, bg, ratio, min });
    }
  }
  return failures;
}

/** Ex.: "light: link sobre bg = 1.26:1 (mín. 4.5)". */
export function formatFailure({ theme, fg, bg, ratio, min }) {
  return `${theme}: ${fg} sobre ${bg} = ${ratio.toFixed(2)}:1 (mín. ${min})`;
}
