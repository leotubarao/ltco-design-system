import { readDesign } from './lib/design-file.mjs';
import { missingRoles, checkContrast, formatFailure } from './lib/contrast.mjs';

const path = process.argv[2] ?? 'DESIGN.md';
const { tokens } = readDesign(path);
const missing = missingRoles(tokens);
const failures = checkContrast(tokens);
for (const key of missing) console.log(`ausente: ${key}`);
for (const f of failures) console.log(formatFailure(f));
if (missing.length || failures.length) {
  console.log(`✖ contraste: ${failures.length} falha(s), ${missing.length} papel(éis) ausente(s) em ${path}`);
  process.exit(1);
}
console.log(`✔ contraste: todos os pares obrigatórios passam em ${path}`);
