/** Atributos de `el`: `text` vira textContent, `style` vira cssText, o resto vira atributo. */
export type ElAttrs = Record<string, string>;

/** Cria um elemento com atributos e filhos. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: ElAttrs = {}, children: Node[] = []): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'text') node.textContent = value;
    else if (key === 'style') node.style.cssText = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) node.appendChild(child);
  return node;
}
