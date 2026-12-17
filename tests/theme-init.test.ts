import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { compileThemeInit } from '../src/tokens/build.ts';

const SRC = compileThemeInit(readFileSync('src/theme-init.ts', 'utf8'));

type Listener = (event: { matches: boolean }) => void;
type FakeWindow = Record<string, unknown> & { ltcoTheme?: LtcoTheme };

function boot({ stored, systemDark = false, storageThrows = false }: { stored?: string; systemDark?: boolean; storageThrows?: boolean } = {}) {
  const classes = new Set<string>();
  const listeners: Listener[] = [];
  const mql = { matches: systemDark, addEventListener: (_t: string, fn: Listener) => listeners.push(fn) };
  const store = new Map<string, string>(stored === undefined ? [] : [['ltco-theme', stored]]);
  const window: FakeWindow = { matchMedia: () => mql };
  if (storageThrows) {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } });
  } else {
    window.localStorage = {
      getItem: (k: string) => (store.has(k) ? store.get(k) : null),
      setItem: (k: string, v: unknown) => store.set(k, String(v)),
      removeItem: (k: string) => store.delete(k),
    };
  }
  const document = {
    documentElement: {
      classList: {
        add: (c: string) => classes.add(c),
        remove: (c: string) => classes.delete(c),
        toggle: (c: string, force?: boolean) => (force ? classes.add(c) : classes.delete(c)),
        contains: (c: string) => classes.has(c),
      },
    },
  };
  window.document = document;
  vm.runInContext(SRC, vm.createContext({ window, document }));
  const fire = (matches: boolean) => { mql.matches = matches; for (const fn of listeners) fn({ matches }); };
  return { theme: window.ltcoTheme!, classes, store, fire };
}

test('sem preferência salva segue o sistema (auto)', () => {
  const { theme, classes } = boot({ systemDark: true });
  assert.equal(theme.get(), 'auto');
  assert.equal(theme.resolved(), 'dark');
  assert.ok(classes.has('dark'));
});

test('valor salvo inválido cai em auto', () => {
  const { theme, classes } = boot({ stored: 'banana', systemDark: false });
  assert.equal(theme.get(), 'auto');
  assert.ok(!classes.has('dark'));
});

test('RF1: localStorage bloqueado não lança erro e o tema funciona em memória', () => {
  const { theme, classes } = boot({ storageThrows: true, systemDark: true });
  assert.equal(theme.get(), 'auto');
  assert.ok(classes.has('dark'));
  assert.doesNotThrow(() => theme.set('light'));
  assert.equal(theme.get(), 'light');
  assert.ok(!classes.has('dark'));
});

test('set grava a escolha e aplica a classe', () => {
  const { theme, classes, store } = boot();
  theme.set('dark');
  assert.equal(store.get('ltco-theme'), 'dark');
  assert.ok(classes.has('dark'));
  theme.set('light');
  assert.equal(store.get('ltco-theme'), 'light');
  assert.ok(!classes.has('dark'));
});

test('modo salvo vence o sistema', () => {
  const { theme, classes } = boot({ stored: 'light', systemDark: true });
  assert.equal(theme.get(), 'light');
  assert.ok(!classes.has('dark'));
});

test('em auto, mudança do sistema atualiza a classe; em modo fixo, não', () => {
  const env = boot({ systemDark: false });
  env.fire(true);
  assert.ok(env.classes.has('dark'));
  env.theme.set('light');
  env.fire(true);
  assert.ok(!env.classes.has('dark'));
});

test('set com valor inválido equivale a auto', () => {
  const { theme } = boot({ stored: 'dark' });
  theme.set('roxo');
  assert.equal(theme.get(), 'auto');
});
