import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const BIN = resolve(ROOT, 'node_modules/.bin/design.md');

/** Um achado do `design.md lint`. */
export interface LintFinding {
  severity: 'error' | 'warning' | 'info';
  rule?: string;
  path?: string;
  message: string;
}

interface RunResult {
  code: number | string;
  stdout: string;
  stderr: string;
}

function run(args: string[]): Promise<RunResult> {
  return new Promise((done) => {
    execFile(BIN, args, { maxBuffer: 32 * 1024 * 1024 }, (error, stdout, stderr) => {
      done({ code: error ? (error.code ?? 1) : 0, stdout, stderr });
    });
  });
}

function cliError(stdout: string, stderr: string): string {
  try {
    const parsed = JSON.parse(stdout);
    if (parsed && parsed.error) return `${parsed.error}: ${parsed.message ?? ''}`.trim();
  } catch {}
  return (stderr || stdout || 'falha desconhecida no CLI design.md').trim();
}

/** Roda `design.md lint` e devolve a contagem de erros/avisos. */
export async function runLint(path: string): Promise<{ errors: number; warnings: number; findings: LintFinding[] }> {
  const { stdout, stderr } = await run(['lint', path]);
  let report: { findings?: LintFinding[]; summary?: { errors?: number; warnings?: number } };
  try {
    report = JSON.parse(stdout);
  } catch {
    throw new Error(`lint sem JSON válido: ${cliError(stdout, stderr)}`);
  }
  const findings: LintFinding[] = report.findings ?? [];
  return {
    errors: report.summary?.errors ?? findings.filter((f) => f.severity === 'error').length,
    warnings: report.summary?.warnings ?? findings.filter((f) => f.severity === 'warning').length,
    findings,
  };
}

/** Exporta tokens pelo CLI oficial ('css-tailwind' | 'dtcg'). */
export async function exportFormat(path: string, format: 'css-tailwind' | 'dtcg'): Promise<string> {
  const { code, stdout, stderr } = await run(['export', '--format', format, path]);
  const trimmed = stdout.trim();
  if (code !== 0 || trimmed.startsWith('{"error"')) throw new Error(cliError(stdout, stderr));
  return stdout;
}
