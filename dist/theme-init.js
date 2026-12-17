/*! LTCO Design System — theme-init.js
 * Coloque no <head>, antes do CSS, para aplicar o tema sem piscar.
 * API: window.ltcoTheme.get() → 'auto'|'light'|'dark'; .set(modo); .resolved() → 'light'|'dark'.
 */
(function () {
    var KEY = 'ltco-theme';
    var MODES = ['auto', 'light', 'dark'];
    var root = window.document.documentElement;
    var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    function isMode(value) {
        return MODES.indexOf(value) >= 0;
    }
    function storage() {
        try {
            return window.localStorage || null;
        }
        catch (e) {
            return null;
        }
    }
    function read() {
        try {
            var s = storage();
            var value = s ? s.getItem(KEY) : null;
            return isMode(value) ? value : 'auto';
        }
        catch (e) {
            return 'auto';
        }
    }
    function write(value) {
        try {
            var s = storage();
            if (s)
                s.setItem(KEY, value);
        }
        catch (e) {
            /* sem persistência (aba privada, storage bloqueado) — o tema vale só nesta página */
        }
    }
    var mode = read();
    function resolved() {
        if (mode === 'auto')
            return media && media.matches ? 'dark' : 'light';
        return mode;
    }
    function apply() {
        root.classList.toggle('dark', resolved() === 'dark');
    }
    if (media && media.addEventListener) {
        media.addEventListener('change', function () {
            if (mode === 'auto')
                apply();
        });
    }
    window.ltcoTheme = {
        get: function () {
            return mode;
        },
        set: function (value) {
            mode = isMode(value) ? value : 'auto';
            write(mode);
            apply();
        },
        resolved: resolved,
    };
    apply();
})();
