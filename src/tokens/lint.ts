import { runLint } from './lib/official-cli.ts';

const path = process.argv[2] ?? 'DESIGN.md';
const { errors, warnings, findings } = await runLint(path);
for (const f of findings.filter((x) => x.severity === 'error')) {
  console.error(`✖ ${f.path ?? ''} ${f.message} [${f.rule}]`);
}
const ignoredRules = new Set<string | undefined>(['orphaned-tokens', 'token-summary']);
for (const f of findings.filter((x) => x.severity === 'warning' && !ignoredRules.has(x.rule))) {
  console.warn(`⚠ ${f.path ?? ''} ${f.message} [${f.rule}]`);
}
console.log(`design.md lint: ${errors} erro(s), ${warnings} aviso(s) em ${path}`);
process.exit(errors > 0 ? 1 : 0);
