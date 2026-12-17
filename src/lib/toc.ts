/** Sumário da página: cada `<section>` com `id` e `data-nav`, na ordem do documento. */
export function buildToc(html: string): { id: string; label: string }[] {
  return [...html.matchAll(/<section\b[^>]*>/g)].flatMap(([tag]) => {
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const label = tag.match(/\bdata-nav="([^"]+)"/)?.[1];
    return id && label ? [{ id, label }] : [];
  });
}
