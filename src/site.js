/* LTCO Design System — comportamento do site de documentação.
 * Script clássico (sem módulos) para funcionar também via file://.
 */
(function () {
  'use strict';

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '850', '900', '950'];
  var OFFICIAL = { 'electric-600': true, 'signal-300': true, 'carbon-900': true, 'carbon-100': true, 'carbon-950': true };

  function el(tag, attrs, children) {
    var node = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === 'text') node.textContent = attrs[key];
      else if (key === 'style') node.style.cssText = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { node.appendChild(child); });
    return node;
  }

  /* ---------- cor ---------- */

  function parseRgb(value) {
    var m = String(value).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
    return m ? [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3])] : null;
  }
  function toHex(rgb) {
    return '#' + rgb.map(function (c) { return ('0' + c.toString(16)).slice(-2); }).join('').toUpperCase();
  }
  function luminance(rgb) {
    var c = rgb.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    var la = luminance(a);
    var lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  /* Resolve uma cor CSS (inclusive var()) para [r,g,b] usando um elemento de prova. */
  var probe;
  function resolveColor(cssValue, scope) {
    if (!probe) probe = el('span', { 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0;overflow:hidden' });
    (scope || doc.body).appendChild(probe);
    probe.style.color = '';
    probe.style.color = cssValue;
    var rgb = parseRgb(getComputedStyle(probe).color);
    probe.remove();
    return rgb;
  }

  var WHITE = [255, 255, 255];
  var CARBON = [32, 32, 39];

  function buildRamps() {
    doc.querySelectorAll('[data-ramp]').forEach(function (ramp) {
      var name = ramp.getAttribute('data-ramp');
      var rootStyle = getComputedStyle(doc.documentElement);
      STEPS.forEach(function (step) {
        var token = name + '-' + step;
        if (!rootStyle.getPropertyValue('--color-' + token).trim()) return;
        var rgb = resolveColor('var(--color-' + token + ')');
        if (!rgb) return;
        var chip = el('div', { class: 'swatch-chip' + (OFFICIAL[token] ? ' swatch-official' : ''), style: 'background: var(--color-' + token + ')', 'aria-hidden': 'true' });
        var meta = el('div', { class: 'swatch-meta' }, [
          el('b', { text: step + (OFFICIAL[token] ? ' · oficial' : '') }),
          el('br'),
          doc.createTextNode(toHex(rgb)),
          el('br'),
          doc.createTextNode('W ' + contrast(rgb, WHITE).toFixed(2)),
          el('br'),
          doc.createTextNode('C ' + contrast(rgb, CARBON).toFixed(2)),
        ]);
        ramp.appendChild(el('div', { title: token }, [chip, meta]));
      });
    });
  }

  function buildRoles() {
    doc.querySelectorAll('[data-roles]').forEach(function (panel) {
      var list = panel.querySelector('[data-role-list]') || panel;
      panel.getAttribute('data-roles').split(/\s*,\s*/).forEach(function (role) {
        var rgb = resolveColor('var(--ltco-' + role + ')', panel);
        if (!rgb) return;
        list.appendChild(el('li', { class: 'flex items-center gap-3 py-1' }, [
          el('span', { class: 'size-6 shrink-0 rounded-sm border border-border', style: 'background: var(--ltco-' + role + ')', 'aria-hidden': 'true' }),
          el('span', { class: 'min-w-0 flex-1 truncate font-mono text-xs', text: role }),
          el('span', { class: 'font-mono text-xs text-fg-muted', text: toHex(rgb) }),
        ]));
      });
    });
  }

  /* Pares texto/fundo: calcula a razão de contraste real a partir das cores computadas. */
  function fillPairs() {
    doc.querySelectorAll('[data-pair]').forEach(function (tile) {
      var out = tile.querySelector('[data-ratio]');
      var cs = getComputedStyle(tile);
      var fg = parseRgb(cs.color);
      var bg = parseRgb(cs.backgroundColor);
      if (out && fg && bg) out.textContent = contrast(fg, bg).toFixed(2) + ':1';
    });
  }

  /* ---------- tipografia ---------- */

  function fillTypeMeta() {
    doc.querySelectorAll('[data-type-sample]').forEach(function (sample) {
      var meta = sample.parentElement.querySelector('[data-type-meta]');
      if (!meta) return;
      var cs = getComputedStyle(sample);
      var family = /Mono/.test(cs.fontFamily) ? 'Plex Mono' : 'Plex Sans';
      meta.textContent = [family, cs.fontSize + ' / ' + cs.lineHeight, cs.fontWeight].join(' · ');
    });
  }

  /* ---------- tema ---------- */

  function syncThemeButtons() {
    if (!window.ltcoTheme) return;
    var mode = window.ltcoTheme.get();
    doc.querySelectorAll('[data-theme-set]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-theme-set') === mode));
    });
  }
  function bindThemeToggle() {
    doc.querySelectorAll('[data-theme-set]').forEach(function (button) {
      button.addEventListener('click', function () {
        if (!window.ltcoTheme) return;
        window.ltcoTheme.set(button.getAttribute('data-theme-set'));
        syncThemeButtons();
      });
    });
    syncThemeButtons();
  }

  /* ---------- movimento ---------- */

  function typeOn(target) {
    var text = target.getAttribute('data-type-on');
    var out = target.querySelector('[data-type-out]');
    if (!out) return;
    clearInterval(target._timer);
    if (reduceMotion) { out.textContent = text; return; }
    var i = 0;
    out.textContent = '';
    target._timer = setInterval(function () {
      i += 1;
      out.textContent = text.slice(0, i);
      if (i >= text.length) clearInterval(target._timer);
    }, 40);
  }
  function play(group) {
    group.classList.remove('is-playing');
    void group.offsetWidth; // reinicia as animações CSS
    group.classList.add('is-playing');
    group.querySelectorAll('[data-type-on]').forEach(typeOn);
  }
  function bindReplay() {
    doc.querySelectorAll('[data-demo]').forEach(play);
    doc.querySelectorAll('[data-replay]').forEach(function (button) {
      button.addEventListener('click', function () {
        var group = doc.getElementById(button.getAttribute('data-replay'));
        if (group) play(group);
      });
    });
  }

  /* ---------- componentes ---------- */

  function bindSwitches() {
    doc.querySelectorAll('[role="switch"]').forEach(function (sw) {
      sw.addEventListener('click', function () {
        sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
      });
    });
  }

  /* Toast: clona o <template> indicado em data-toast para a região aria-live; some em 5s. */
  function bindToasts() {
    var region = doc.getElementById('toast-region');
    if (!region) return;
    doc.querySelectorAll('[data-toast]').forEach(function (button) {
      button.addEventListener('click', function () {
        var tpl = doc.getElementById(button.getAttribute('data-toast'));
        if (!tpl) return;
        var toast = tpl.content.firstElementChild.cloneNode(true);
        var close = function () { toast.remove(); };
        var closer = toast.querySelector('[data-toast-close]');
        if (closer) closer.addEventListener('click', close);
        region.appendChild(toast);
        setTimeout(close, 5000);
      });
    });
  }

  /* Abas: clique seleciona; setas, Home e End movem a seleção (tabindex móvel). */
  function bindTabs() {
    doc.querySelectorAll('[role="tablist"]').forEach(function (list) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          var panel = doc.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () { select(tab, false); });
        tab.addEventListener('keydown', function (event) {
          var next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          select(tabs[(next + tabs.length) % tabs.length], true);
        });
      });
    });
  }

  /* Dialog nativo: showModal() abre; Esc e [data-dialog-close] fecham; o navegador devolve o foco. */
  function bindDialogs() {
    doc.querySelectorAll('[data-dialog-open]').forEach(function (button) {
      button.addEventListener('click', function () {
        var dialog = doc.getElementById(button.getAttribute('data-dialog-open'));
        if (dialog && dialog.showModal) dialog.showModal();
      });
    });
    doc.querySelectorAll('dialog [data-dialog-close]').forEach(function (button) {
      button.addEventListener('click', function () { button.closest('dialog').close(); });
    });
  }

  /* Menu: botão com aria-expanded; abre focando o 1º item; setas navegam; Esc e clique fora fecham. */
  function bindMenus() {
    doc.querySelectorAll('[data-menu]').forEach(function (root) {
      var trigger = root.querySelector('[aria-haspopup="menu"]');
      var menu = doc.getElementById(trigger.getAttribute('aria-controls'));
      var items = Array.prototype.slice.call(menu.querySelectorAll('[role="menuitem"]'));
      function setOpen(open, focusTrigger) {
        trigger.setAttribute('aria-expanded', String(open));
        menu.hidden = !open;
        if (open && items[0]) items[0].focus();
        if (!open && focusTrigger) trigger.focus();
      }
      trigger.addEventListener('click', function () { setOpen(menu.hidden, false); });
      menu.addEventListener('keydown', function (event) {
        var i = items.indexOf(doc.activeElement);
        if (event.key === 'Escape') { event.preventDefault(); setOpen(false, true); }
        if (event.key === 'ArrowDown') { event.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (event.key === 'ArrowUp') { event.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      });
      items.forEach(function (item) { item.addEventListener('click', function () { setOpen(false, true); }); });
      doc.addEventListener('click', function (event) { if (!root.contains(event.target) && !menu.hidden) setOpen(false, false); });
    });
  }

  /* ---------- utilidades ---------- */

  function bindCopy() {
    doc.querySelectorAll('[data-copy]').forEach(function (button) {
      button.addEventListener('click', function () {
        var source = doc.getElementById(button.getAttribute('data-copy'));
        if (!source || !navigator.clipboard) return;
        navigator.clipboard.writeText(source.textContent).then(function () {
          var label = button.textContent;
          button.textContent = 'Copiado';
          setTimeout(function () { button.textContent = label; }, 1500);
        }, function () { /* sem permissão de área de transferência (ex.: file://) */ });
      });
    });
  }

  function bindScrollSpy() {
    var links = doc.querySelectorAll('.toc-link');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var byId = {};
    links.forEach(function (link) { byId[link.getAttribute('href').slice(1)] = link; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.removeAttribute('aria-current'); });
        var active = byId[entry.target.id];
        if (active) active.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(byId).forEach(function (id) {
      var section = doc.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  function init() {
    bindThemeToggle();
    buildRamps();
    buildRoles();
    fillPairs();
    fillTypeMeta();
    bindReplay();
    bindCopy();
    bindSwitches();
    bindToasts();
    bindTabs();
    bindDialogs();
    bindMenus();
    bindScrollSpy();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fillTypeMeta);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
