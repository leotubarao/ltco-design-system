/** Marca no sumário (`.toc-link`) a seção visível. */
export function initScrollSpy(): void {
  const links = document.querySelectorAll('.toc-link');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId: Record<string, Element> = {};
  links.forEach((link) => { byId[(link.getAttribute('href') ?? '').slice(1)] = link; });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.removeAttribute('aria-current'));
      const active = byId[entry.target.id];
      if (active) active.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-20% 0px -70% 0px' });
  Object.keys(byId).forEach((id) => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
}
