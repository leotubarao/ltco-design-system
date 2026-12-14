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

  /* ---------- gráficos (SVG desenhado a partir de um JSON na página) ----------
   * Cores por classe (stroke-chart-N / fill-chart-N): o Tailwind resolve no tema do elemento.
   */
  var SVGNS = 'http://www.w3.org/2000/svg';
  var STROKE = ['stroke-chart-1', 'stroke-chart-2', 'stroke-chart-3', 'stroke-chart-4', 'stroke-chart-5', 'stroke-chart-6', 'stroke-chart-7', 'stroke-chart-8'];
  var FILL = ['fill-chart-1', 'fill-chart-2', 'fill-chart-3', 'fill-chart-4', 'fill-chart-5', 'fill-chart-6', 'fill-chart-7', 'fill-chart-8'];
  var BG = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5', 'bg-chart-6', 'bg-chart-7', 'bg-chart-8'];
  var numberFmt = new Intl.NumberFormat('pt-BR');
  var compactFmt = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

  function svgEl(tag, attrs, parent) {
    var node = doc.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    if (parent) parent.appendChild(node);
    return node;
  }
  /* Teto "redondo" do eixo: passo de 1, 2, 2,5 ou 5 × 10^n; entre 4 e 6 marcas, o teto mais justo. */
  function niceScale(max) {
    var best = null;
    [4, 5, 6].forEach(function (ticks) {
      var raw = max / ticks;
      var mag = Math.pow(10, Math.floor(Math.log10(raw)));
      var step = [1, 2, 2.5, 5, 10].map(function (m) { return m * mag; }).filter(function (s) { return s >= raw; })[0];
      if (!best || step * ticks < best.max) best = { step: step, max: step * ticks };
    });
    return best;
  }
  function tickLabel(value, axisMax) { return axisMax >= 10000 ? compactFmt.format(value) : numberFmt.format(value); }

  function buildLegend(series, kind) {
    var legend = el('ul', { class: 'mb-stack-sm flex flex-wrap gap-x-4 gap-y-1 type-body-sm text-fg' });
    series.forEach(function (s, i) {
      var key = kind === 'line'
        ? el('span', { class: 'h-0.5 w-3 rounded-full ' + BG[i], 'aria-hidden': 'true' })
        : el('span', { class: 'size-2.5 rounded-xs ' + BG[i], 'aria-hidden': 'true' });
      var item = el('li', { class: 'flex items-center gap-2' }, [key]);
      item.appendChild(doc.createTextNode(s.name));
      legend.appendChild(item);
    });
    return legend;
  }

  function buildTable(data, caption) {
    var head = el('tr', {}, [el('th', { scope: 'col', text: '' })]);
    data.series.forEach(function (s) { head.appendChild(el('th', { scope: 'col', class: 'text-right', text: s.name })); });
    var body = el('tbody');
    data.labels.forEach(function (label, i) {
      var row = el('tr', {}, [el('th', { scope: 'row', class: 'text-left font-normal', text: label })]);
      data.series.forEach(function (s) { row.appendChild(el('td', { class: 'text-right font-mono tabular-nums', text: numberFmt.format(s.values[i]) })); });
      body.appendChild(row);
    });
    var table = el('table', { class: 'ref-table chart-table' }, [el('caption', { class: 'sr-only', text: caption }), el('thead', {}, [head]), body]);
    return el('details', { class: 'mt-stack-sm' }, [
      el('summary', { class: 'cursor-pointer type-label-md text-fg-muted hover:text-fg', text: 'Ver dados em tabela' }),
      el('div', { class: 'mt-2 overflow-x-auto' }, [table]),
    ]);
  }

  function showTooltip(tip, plot, title, rows, x, y) {
    tip.textContent = '';
    tip.appendChild(el('p', { class: 'mb-1 font-mono text-xs text-fg-muted', text: title }));
    rows.forEach(function (r) {
      tip.appendChild(el('p', { class: 'flex items-center gap-2' }, [
        el('span', { class: 'h-0.5 w-3 rounded-full ' + BG[r.index], 'aria-hidden': 'true' }),
        el('b', { class: 'font-mono font-medium tabular-nums text-fg', text: numberFmt.format(r.value) }),
        el('span', { class: 'text-fg-muted', text: r.name }),
      ]));
    });
    tip.hidden = false;
    var w = tip.offsetWidth;
    var left = x + 12 + w > plot.clientWidth ? x - 12 - w : x + 12;
    tip.style.left = Math.max(0, left) + 'px';
    tip.style.top = Math.max(0, y) + 'px';
  }

  var M = { top: 12, right: 16, bottom: 28, left: 52 };
  var CHART_H = 280;

  function drawLine(plot, data, state) {
    var W = plot.clientWidth;
    var pw = W - M.left - M.right;
    var ph = CHART_H - M.top - M.bottom;
    var n = data.labels.length;
    var max = Math.max.apply(null, data.series.map(function (s) { return Math.max.apply(null, s.values); }));
    var scale = niceScale(max);
    var x = function (i) { return M.left + (i * pw) / (n - 1); };
    var y = function (v) { return M.top + ph * (1 - v / scale.max); };
    var svg = svgEl('svg', { width: W, height: CHART_H, viewBox: '0 0 ' + W + ' ' + CHART_H, 'aria-hidden': 'true', class: 'block overflow-visible' });
    for (var t = 0; t <= scale.max; t += scale.step) {
      svgEl('line', { x1: M.left, x2: W - M.right, y1: y(t), y2: y(t), class: 'stroke-border', 'stroke-width': 1 }, svg);
      svgEl('text', { x: M.left - 8, y: y(t), dy: '0.32em', 'text-anchor': 'end', class: 'fill-fg-muted font-mono text-[11px]' }, svg).textContent = tickLabel(t, scale.max);
    }
    var every = pw / n < 40 ? 2 : 1;
    data.labels.forEach(function (label, i) {
      if (i % every) return;
      svgEl('text', { x: x(i), y: CHART_H - 8, 'text-anchor': 'middle', class: 'fill-fg-muted font-mono text-[11px]' }, svg).textContent = label;
    });
    var cross = svgEl('line', { y1: M.top, y2: M.top + ph, class: 'stroke-border-strong', 'stroke-width': 1, visibility: 'hidden' }, svg);
    var dots = data.series.map(function (s, si) {
      var d = s.values.map(function (v, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(v); }).join(' ');
      svgEl('path', { d: d, fill: 'none', class: STROKE[si], 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
      svgEl('circle', { cx: x(n - 1), cy: y(s.values[n - 1]), r: 4, class: FILL[si] + ' stroke-surface', 'stroke-width': 2 }, svg);
      return svgEl('circle', { r: 4, class: FILL[si] + ' stroke-surface', 'stroke-width': 2, visibility: 'hidden' }, svg);
    });
    plot.replaceChildren(svg, state.tip);
    state.count = n;
    state.show = function (i) {
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
      dots.forEach(function (dot, si) {
        dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(data.series[si].values[i])); dot.setAttribute('visibility', 'visible');
      });
      showTooltip(state.tip, plot, data.labels[i], data.series.map(function (s, si) { return { index: si, name: s.name, value: s.values[i] }; }), x(i), M.top);
    };
    state.hide = function () {
      cross.setAttribute('visibility', 'hidden');
      dots.forEach(function (dot) { dot.setAttribute('visibility', 'hidden'); });
      state.tip.hidden = true;
    };
    state.indexAt = function (px) { return Math.max(0, Math.min(n - 1, Math.round(((px - M.left) / pw) * (n - 1)))); };
  }

  function drawBars(plot, data, state) {
    var W = plot.clientWidth;
    var pw = W - M.left - M.right;
    var ph = CHART_H - M.top - M.bottom;
    var n = data.labels.length;
    var m = data.series.length;
    var GAP = 2;
    var max = Math.max.apply(null, data.series.map(function (s) { return Math.max.apply(null, s.values); }));
    var scale = niceScale(max);
    var y = function (v) { return M.top + ph * (1 - v / scale.max); };
    var band = pw / n;
    var barW = Math.min(24, (band * 0.7 - GAP * (m - 1)) / m);
    var groupW = barW * m + GAP * (m - 1);
    var svg = svgEl('svg', { width: W, height: CHART_H, viewBox: '0 0 ' + W + ' ' + CHART_H, 'aria-hidden': 'true', class: 'block overflow-visible' });
    for (var t = 0; t <= scale.max; t += scale.step) {
      svgEl('line', { x1: M.left, x2: W - M.right, y1: y(t), y2: y(t), class: 'stroke-border', 'stroke-width': 1 }, svg);
      svgEl('text', { x: M.left - 8, y: y(t), dy: '0.32em', 'text-anchor': 'end', class: 'fill-fg-muted font-mono text-[11px]' }, svg).textContent = tickLabel(t, scale.max);
    }
    var groups = data.labels.map(function (label, i) {
      var g = svgEl('g', { class: 'transition-opacity duration-fast ease-standard' }, svg);
      var x0 = M.left + band * i + (band - groupW) / 2;
      data.series.forEach(function (s, si) {
        var v = s.values[i];
        var bx = x0 + si * (barW + GAP);
        var top = y(v);
        var base = y(0);
        var r = Math.min(4, (base - top) / 2, barW / 2);
        /* topo arredondado em 4px, base reta na linha de base */
        var d = 'M' + bx + ' ' + base + 'V' + (top + r) + 'Q' + bx + ' ' + top + ' ' + (bx + r) + ' ' + top +
          'H' + (bx + barW - r) + 'Q' + (bx + barW) + ' ' + top + ' ' + (bx + barW) + ' ' + (top + r) + 'V' + base + 'Z';
        svgEl('path', { d: d, class: FILL[si] }, g);
      });
      svgEl('text', { x: M.left + band * i + band / 2, y: CHART_H - 8, 'text-anchor': 'middle', class: 'fill-fg-muted font-mono text-[11px]' }, svg).textContent = label;
      return g;
    });
    svgEl('line', { x1: M.left, x2: W - M.right, y1: y(0), y2: y(0), class: 'stroke-border-strong', 'stroke-width': 1 }, svg);
    plot.replaceChildren(svg, state.tip);
    state.count = n;
    state.show = function (i) {
      groups.forEach(function (g, gi) { g.style.opacity = gi === i ? '1' : '0.45'; });
      var top = Math.min.apply(null, data.series.map(function (s) { return y(s.values[i]); }));
      showTooltip(state.tip, plot, data.labels[i], data.series.map(function (s, si) { return { index: si, name: s.name, value: s.values[i] }; }), M.left + band * i + band / 2 + groupW / 2, Math.max(M.top, top - 8));
    };
    state.hide = function () {
      groups.forEach(function (g) { g.style.opacity = '1'; });
      state.tip.hidden = true;
    };
    state.indexAt = function (px) { return Math.max(0, Math.min(n - 1, Math.floor((px - M.left) / band))); };
  }

  function renderCharts() {
    doc.querySelectorAll('[data-chart]').forEach(function (host) {
      var source = doc.getElementById(host.getAttribute('data-source'));
      if (!source) return;
      var data = JSON.parse(source.textContent);
      var kind = host.getAttribute('data-chart');
      var draw = kind === 'bar' ? drawBars : drawLine;
      var label = host.getAttribute('data-label') || 'Gráfico';
      var plot = el('div', {
        class: 'chart-plot relative', tabindex: '0', role: 'group',
        'aria-label': label + '. Use as setas para percorrer os valores.',
      });
      var state = { tip: el('div', { class: 'chart-tooltip', hidden: '', 'aria-live': 'polite' }), current: -1 };
      if (data.series.length > 1) host.appendChild(buildLegend(data.series, kind));
      host.appendChild(plot);
      host.appendChild(buildTable(data, label));
      draw(plot, data, state);
      function at(i) { state.current = i; state.show(i); }
      plot.addEventListener('pointermove', function (event) {
        var box = plot.getBoundingClientRect();
        at(state.indexAt(event.clientX - box.left));
      });
      plot.addEventListener('pointerleave', function () { if (doc.activeElement !== plot) state.hide(); });
      plot.addEventListener('focus', function () { at(state.current < 0 ? state.count - 1 : state.current); });
      plot.addEventListener('blur', function () { state.hide(); });
      plot.addEventListener('keydown', function (event) {
        var next = { ArrowRight: state.current + 1, ArrowLeft: state.current - 1, Home: 0, End: state.count - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        at(Math.max(0, Math.min(state.count - 1, next)));
      });
      if ('ResizeObserver' in window) {
        var lastW = 0;
        new ResizeObserver(function () {
          if (plot.clientWidth === lastW) return;
          lastW = plot.clientWidth;
          draw(plot, data, state);
          state.tip.hidden = true;
        }).observe(plot);
      }
    });
  }

  /* Sparkline de KPI: linha discreta, ponto do período atual na cor da série 1. */
  function renderSparklines() {
    doc.querySelectorAll('[data-sparkline]').forEach(function (host) {
      var values = host.getAttribute('data-sparkline').split(',').map(Number);
      var W = 96, H = 28, P = 4;
      var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
      var x = function (i) { return P + (i * (W - 2 * P)) / (values.length - 1); };
      var y = function (v) { return P + (H - 2 * P) * (1 - (v - min) / (max - min || 1)); };
      var svg = svgEl('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
      svgEl('path', { d: values.map(function (v, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(v); }).join(' '), fill: 'none', class: 'stroke-border-strong', 'stroke-width': 1.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
      svgEl('circle', { cx: x(values.length - 1), cy: y(values[values.length - 1]), r: 3, class: 'fill-chart-1' }, svg);
      host.replaceChildren(svg);
    });
  }

  /* Slides: escala o frame de 1920×1080 para a largura disponível. */
  function bindSlides() {
    var frames = doc.querySelectorAll('[data-slide]');
    function fit(viewport) {
      var slide = viewport.firstElementChild;
      if (slide) slide.style.transform = 'scale(' + viewport.clientWidth / 1920 + ')';
    }
    frames.forEach(function (viewport) {
      fit(viewport);
      if ('ResizeObserver' in window) new ResizeObserver(function () { fit(viewport); }).observe(viewport);
    });
    doc.querySelectorAll('[data-grid-toggle]').forEach(function (button) {
      button.addEventListener('click', function () {
        var on = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(on));
        button.textContent = on ? 'Esconder margens e grid' : 'Mostrar margens e grid';
        var scope = button.closest('[data-slides]');
        if (scope) scope.classList.toggle('show-grid', on);
      });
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
    renderCharts();
    renderSparklines();
    bindSlides();
    bindScrollSpy();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fillTypeMeta);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
