import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const BIN = resolve(ROOT, 'node_modules/.bin/design.md');

function run(args) {
  return new Promise((done) => {
    execFile(BIN, args, { maxBuffer: 32 * 1024 * 1024 }, (error, stdout, stderr) => {
      done({ code: error ? (error.code ?? 1) : 0, stdout, stderr });
    });
  });
}

function cliError(stdout, stderr) {
  try {
    const parsed = JSON.parse(stdout);
    if (parsed && parsed.error) return `${parsed.error}: ${parsed.message ?? ''}`.trim();
  } catch {}
  return (stderr || stdout || 'falha desconhecida no CLI design.md').trim();
}

/** Roda `design.md lint` e devolve a contagem de erros/avisos. */
export async function runLint(path) {
  const { stdout, stderr } = await run(['lint', path]);
  let report;
  try {
    report = JSON.parse(stdout);
  } catch {
    throw new Error(`lint sem JSON válido: ${cliError(stdout, stderr)}`);
  }
  const findings = report.findings ?? [];
  return {
    errors: report.summary?.errors ?? findings.filter((f) => f.severity === 'error').length,
    warnings: report.summary?.warnings ?? findings.filter((f) => f.severity === 'warning').length,
    findings,
  };
}

/** Exporta tokens pelo CLI oficial ('css-tailwind' | 'dtcg'). */
export async function exportFormat(path, format) {
  const { code, stdout, stderr } = await run(['export', '--format', format, path]);
  const trimmed = stdout.trim();
  if (code !== 0 || trimmed.startsWith('{"error"')) throw new Error(cliError(stdout, stderr));
  return stdout;
}
