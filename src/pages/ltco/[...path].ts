import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';

/** Arquivos de uma pasta, recursivamente, com caminho relativo a ela (separador `/`). */
function filesIn(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split('\\').join('/'));
}

/** `/ltco/*`: o pacote dist/ como está, mais o DESIGN.md, para download. */
export const getStaticPaths = (() => [
  ...filesIn('dist').map((path) => ({ params: { path }, props: { file: join('dist', path) } })),
  { params: { path: 'DESIGN.md' }, props: { file: 'DESIGN.md' } },
]) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => new Response(readFileSync(props.file as string));
