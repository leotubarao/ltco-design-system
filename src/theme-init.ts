/*! LTCO Design System — theme-init.js
 * Coloque no <head>, antes do CSS, para aplicar o tema sem piscar.
 * API: window.ltcoTheme.get() → 'auto'|'light'|'dark'; .set(modo); .resolved() → 'light'|'dark'.
 */
(function () {
  type Mode = 'auto' | 'light' | 'dark';
  var KEY = 'ltco-theme';
  var MODES: Mode[] = ['auto', 'light', 'dark'];
  var root = window.document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function isMode(value: unknown): value is Mode {
    return MODES.indexOf(value as Mode) >= 0;
  }
  function storage(): Storage | null {
    try {
      return window.localStorage || null;
    } catch (e) {
      return null;
    }
  }
  function read(): Mode {
    try {
      var s = storage();
      var value = s ? s.getItem(KEY) : null;
      return isMode(value) ? value : 'auto';
    } catch (e) {
      return 'auto';
    }
  }
  function write(value: Mode): void {
    try {
      var s = storage();
      if (s) s.setItem(KEY, value);
    } catch (e) {
      /* sem persistência (aba privada, storage bloqueado) — o tema vale só nesta página */
    }
  }

  var mode = read();

  function resolved(): 'light' | 'dark' {
    if (mode === 'auto') return media && media.matches ? 'dark' : 'light';
    return mode;
  }
  function apply(): void {
    root.classList.toggle('dark', resolved() === 'dark');
  }

  if (media && media.addEventListener) {
    media.addEventListener('change', function () {
      if (mode === 'auto') apply();
    });
  }

  window.ltcoTheme = {
    get: function () {
      return mode;
    },
    set: function (value: string) {
      mode = isMode(value) ? value : 'auto';
      write(mode);
      apply();
    },
    resolved: resolved,
  };

  apply();
})();
