// Ferramenta de autoria: imprime as rampas como linhas YAML para colar em `colors:` no DESIGN.md.
import { makeRamp } from './lib/color.ts';
import { RAMP_SPECS } from './lib/ramps.ts';

const lines = ['  white: "#FFFFFF"', '  black: "#000000"'];
for (const [name, spec] of Object.entries(RAMP_SPECS)) {
  const ramp = makeRamp(spec);
  for (const step of spec.steps) lines.push(`  ${name}-${step}: "${ramp[step]}"`);
}
console.log(lines.join('\n'));
