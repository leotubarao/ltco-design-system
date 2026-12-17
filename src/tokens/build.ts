import { copyFileSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { readDesign } from './lib/design-file.ts';
import { runLint, exportFormat } from './lib/official-cli.ts';
import { missingRoles, checkContrast, formatFailure } from './lib/contrast.ts';
import { filterOfficialTheme, buildThemeAdditions, augmentDtcg } from './lib/theme.ts';
import { buildModes } from './lib/modes.ts';
import { buildTypeUtilities } from './lib/type-utilities.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const UNICODE: Record<string, string> = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
};

/** Um arquivo de fonte auto-hospedado. */
export interface FontFile {
  pkg: string;
  family: string;
  weight: number;
  style: string;
  subset: string;
  file: string;
}

type FontSpec = [pkg: string, family: string, weight: number, style: string];

/** Fontes auto-hospedadas: [pacote, família, peso, estilo]. */
export const FONT_FILES: FontFile[] = [
  ...([[400, 'normal'], [400, 'italic'], [500, 'normal'], [600, 'normal'], [700, 'normal']] as const).map(([w, s]): FontSpec => ['ibm-plex-sans', 'IBM Plex Sans', w, s]),
  ...[400, 500, 600, 700].map((w): FontSpec => ['ibm-plex-mono', 'IBM Plex Mono', w, 'normal']),
].flatMap(([pkg, family, weight, style]) =>
  Object.keys(UNICODE).map((subset) => ({ pkg, family, weight, style, subset, file: `${pkg}-${subset}-${weight}-${style}.woff2` })));

function fontFaces(): string {
  return FONT_FILES.map(({ family, weight, style, subset, file }) => [
    '@font-face {',
    `  font-family: "${family}";`,
    `  font-style: ${style};`,
    `  font-weight: ${weight};`,
    '  font-display: swap;',
    `  src: url("./fonts/${file}") format("woff2");`,
    `  unicode-range: ${UNICODE[subset]};`,
    '}',
  ].join('\n')).join('\n\n');
}

const LTCO_CSS = `/* LTCO Design System — entrada para Tailwind v4. Gerado por src/tokens/build.ts a partir do DESIGN.md. */
@import "tailwindcss";
@import "./theme.css";
@import "./modes.css";
@import "./base.css";
`;

/**
 * Compila o src/theme-init.ts para um script clássico (sem import/export), para colar
 * inline no <head> de qualquer projeto. Só tira os tipos: o corpo já é ES5.
 */
export function compileThemeInit(source: string): string {
  return ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2017, moduleDetection: ts.ModuleDetectionKind.Legacy, alwaysStrict: false, removeComments: false },
  }).outputText;
}

/**
 * Gera o dist/ a partir do DESIGN.md. Grava num diretório temporário e só troca
 * pelo outDir quando tudo deu certo — um erro preserva o dist anterior.
 */
export async function build({ designPath = 'DESIGN.md', outDir = 'dist' }: { designPath?: string; outDir?: string } = {}): Promise<{ files: string[] }> {
  const lint = await runLint(designPath);
  if (lint.errors > 0) {
    const msgs = lint.findings.filter((f) => f.severity === 'error').map((f) => `${f.path ?? ''} ${f.message}`);
    throw new Error(`design.md lint reprovou ${designPath}:\n${msgs.join('\n')}`);
  }
  const [twCss, dtcgJson] = await Promise.all([exportFormat(designPath, 'css-tailwind'), exportFormat(designPath, 'dtcg')]);
  const { tokens } = readDesign(designPath);
  const missing = missingRoles(tokens);
  const failures = checkContrast(tokens);
  if (missing.length || failures.length) {
    throw new Error(['Papéis/contraste reprovados:', ...missing.map((m) => `ausente: ${m}`), ...failures.map(formatFailure)].join('\n'));
  }

  const files: Record<string, string> = {
    'tokens.json': `${JSON.stringify(augmentDtcg(JSON.parse(dtcgJson), tokens), null, 2)}\n`,
    'theme.css': [
      '/* Gerado por src/tokens/build.ts a partir do DESIGN.md — não edite. */',
      filterOfficialTheme(twCss),
      buildThemeAdditions(tokens),
      buildTypeUtilities(tokens),
    ].join('\n'),
    'modes.css': `/* Gerado por src/tokens/build.ts a partir do DESIGN.md — não edite. */\n${buildModes(tokens)}`,
    'base.css': readFileSync(join(ROOT, 'src/styles/base.css'), 'utf8'),
    'fonts.css': `/* IBM Plex Sans + IBM Plex Mono (OFL). Carregue à parte: <link rel="stylesheet" href=".../dist/fonts.css">. */\n${fontFaces()}\n`,
    'ltco.css': LTCO_CSS,
    'theme-init.js': compileThemeInit(readFileSync(join(ROOT, 'src/theme-init.ts'), 'utf8')),
  };

  const tmp = `${outDir}.tmp-${process.pid}`;
  rmSync(tmp, { recursive: true, force: true });
  try {
    mkdirSync(join(tmp, 'fonts'), { recursive: true });
    for (const [name, content] of Object.entries(files)) writeFileSync(join(tmp, name), content);
    for (const { pkg, file } of FONT_FILES) copyFileSync(join(ROOT, 'node_modules/@fontsource', pkg, 'files', file), join(tmp, 'fonts', file));
    rmSync(outDir, { recursive: true, force: true });
    mkdirSync(dirname(resolve(outDir)), { recursive: true });
    renameSync(tmp, outDir);
  } catch (error) {
    rmSync(tmp, { recursive: true, force: true });
    throw error;
  }
  return { files: [...Object.keys(files), 'fonts/'] };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  build({ designPath: process.argv[2] ?? 'DESIGN.md', outDir: process.argv[3] ?? 'dist' })
    .then(({ files }) => console.log(`✔ dist gerado: ${files.join(', ')}`))
    .catch((error: Error) => { console.error(`✖ build falhou\n${error.message}`); process.exit(1); });
}
