import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

test('workflow do GitHub Pages publica site/ a cada push em master', () => {
  const wf = parse(readFileSync('.github/workflows/pages.yml', 'utf8'));
  assert.deepEqual(wf.on.push.branches, ['master']);
  assert.ok('workflow_dispatch' in wf.on);
  assert.deepEqual(wf.permissions, { contents: 'read', pages: 'write', 'id-token': 'write' });
  const steps = Object.values(wf.jobs).flatMap((job) => job.steps ?? []);
  const uses = steps.map((s) => s.uses ?? '');
  assert.ok(uses.some((u) => u.startsWith('actions/configure-pages@')));
  const upload = steps.find((s) => (s.uses ?? '').startsWith('actions/upload-pages-artifact@'));
  assert.equal(upload?.with?.path, 'site');
  assert.ok(uses.some((u) => u.startsWith('actions/deploy-pages@')));
  assert.ok(!steps.some((s) => /npm|node/.test(s.run ?? '')), 'sem build no CI: site/ é versionado');
});
