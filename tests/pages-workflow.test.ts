import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

type Step = { uses?: string; run?: string; with?: Record<string, unknown> };
type Workflow = {
  on: { push: { branches: string[] }; workflow_dispatch?: unknown };
  permissions: Record<string, string>;
  jobs: Record<string, { needs?: string; environment?: { name: string }; steps?: Step[] }>;
};

test('workflow gera o site com Astro e publica site/ a cada push em master', () => {
  const wf = parse(readFileSync('.github/workflows/pages.yml', 'utf8')) as Workflow;
  assert.deepEqual(wf.on.push.branches, ['master']);
  assert.ok('workflow_dispatch' in wf.on);
  assert.deepEqual(wf.permissions, { contents: 'read', pages: 'write', 'id-token': 'write' });
  const steps = Object.values(wf.jobs).flatMap((j) => j.steps ?? []);
  const runs = steps.map((s) => s.run ?? '').join('\n');
  assert.match(runs, /npm ci/);
  assert.match(runs, /npm run build/);
  assert.equal(String(steps.find((s) => s.uses?.startsWith('actions/setup-node@'))?.with?.['node-version']), '24');
  assert.equal(steps.find((s) => s.uses?.startsWith('actions/upload-pages-artifact@'))?.with?.path, 'site');
  assert.ok(steps.some((s) => s.uses?.startsWith('actions/deploy-pages@')));
  const deploy = Object.values(wf.jobs).find((j) => j.steps?.some((s) => s.uses?.startsWith('actions/deploy-pages@')));
  assert.equal(deploy?.needs, 'build', 'publicação depende do job de build');
  assert.equal(deploy?.environment?.name, 'github-pages');
});
