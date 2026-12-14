import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SRC = readFileSync('src/theme-init.js', 'utf8');

function boot({ stored, systemDark = false, storageThrows = false } = {}) {
  const classes = new Set();
  const listeners = [];
  const mql = { matches: systemDark, addEventListener: (_t, fn) => listeners.push(fn) };
  const store = new Map(stored === undefined ? [] : [['ltco-theme', stored]]);
  const window = { matchMedia: () => mql };
  if (storageThrows) {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } });
  } else {
    window.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    };
  }
  const document = {
    documentElement: {
      classList: {
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        toggle: (c, force) => (force ? classes.add(c) : classes.delete(c)),
        contains: (c) => classes.has(c),
      },
    },
  };
  window.document = document;
  vm.runInContext(SRC, vm.createContext({ window, document }));
  const fire = (matches) => { mql.matches = matches; for (const fn of listeners) fn({ matches }); };
  return { theme: window.ltcoTheme, classes, store, fire };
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
