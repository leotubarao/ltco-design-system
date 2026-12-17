/** `[role="switch"]`: clique inverte `aria-checked`. */
export function initSwitches(): void {
  document.querySelectorAll('[role="switch"]').forEach((sw) => {
    sw.addEventListener('click', () => {
      sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
    });
  });
}

/** Toast: clona o `<template>` indicado em `data-toast` para a região aria-live; some em 5s. */
export function initToasts(): void {
  const region = document.getElementById('toast-region');
  if (!region) return;
  document.querySelectorAll('[data-toast]').forEach((button) => {
    button.addEventListener('click', () => {
      const tpl = document.getElementById(button.getAttribute('data-toast') ?? '');
      if (!(tpl instanceof HTMLTemplateElement) || !tpl.content.firstElementChild) return;
      const toast = tpl.content.firstElementChild.cloneNode(true) as Element;
      const close = () => toast.remove();
      toast.querySelector('[data-toast-close]')?.addEventListener('click', close);
      region.appendChild(toast);
      setTimeout(close, 5000);
    });
  });
}

const TAB_KEYS: Record<string, (i: number, last: number) => number> = {
  ArrowRight: (i) => i + 1,
  ArrowLeft: (i) => i - 1,
  Home: () => 0,
  End: (_, last) => last,
};

/** Abas: clique seleciona; setas, Home e End movem a seleção (tabindex móvel). */
export function initTabs(): void {
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
    const select = (tab: HTMLElement, focus: boolean) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
        if (panel) panel.hidden = !on;
      }
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (event) => {
        const move = TAB_KEYS[event.key];
        if (!move) return;
        event.preventDefault();
        const next = move(i, tabs.length - 1);
        select(tabs[(next + tabs.length) % tabs.length], true);
      });
    });
  });
}

/** Dialog nativo: `showModal()` abre; Esc e `[data-dialog-close]` fecham; o navegador devolve o foco. */
export function initDialogs(): void {
  document.querySelectorAll('[data-dialog-open]').forEach((button) => {
    button.addEventListener('click', () => {
      const dialog = document.getElementById(button.getAttribute('data-dialog-open') ?? '');
      if (dialog instanceof HTMLDialogElement) dialog.showModal();
    });
  });
  document.querySelectorAll('dialog [data-dialog-close]').forEach((button) => {
    button.addEventListener('click', () => button.closest('dialog')?.close());
  });
}

/** Menu: botão com aria-expanded; abre focando o 1º item; setas navegam; Esc e clique fora fecham. */
export function initMenus(): void {
  document.querySelectorAll('[data-menu]').forEach((root) => {
    const trigger = root.querySelector<HTMLElement>('[aria-haspopup="menu"]');
    const menu = document.getElementById(trigger?.getAttribute('aria-controls') ?? '');
    if (!trigger || !menu) return;
    const items = [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const setOpen = (open: boolean, focusTrigger: boolean) => {
      trigger.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
      if (open && items[0]) items[0].focus();
      if (!open && focusTrigger) trigger.focus();
    };
    trigger.addEventListener('click', () => setOpen(menu.hidden !== false, false));
    menu.addEventListener('keydown', (event) => {
      const i = items.indexOf(document.activeElement as HTMLElement);
      if (event.key === 'Escape') { event.preventDefault(); setOpen(false, true); }
      if (event.key === 'ArrowDown') { event.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (event.key === 'ArrowUp') { event.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    items.forEach((item) => item.addEventListener('click', () => setOpen(false, true)));
    document.addEventListener('click', (event) => {
      if (!root.contains(event.target as Node) && !menu.hidden) setOpen(false, false);
    });
  });
}
