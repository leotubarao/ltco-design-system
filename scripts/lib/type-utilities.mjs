/** Um utilitário composto `type-<token>` por token de tipografia. */
export function buildTypeUtilities(tokens) {
  const out = [];
  for (const [name, t] of Object.entries(tokens.typography ?? {})) {
    const family = t.fontFamily === 'IBM Plex Mono' ? 'var(--font-mono)' : 'var(--font-sans)';
    out.push(
      `@utility type-${name} {`,
      `  font-family: ${family};`,
      `  font-size: ${t.fontSize};`,
      `  line-height: ${t.lineHeight};`,
      `  letter-spacing: ${t.letterSpacing};`,
      `  font-weight: ${t.fontWeight};`,
      ...(name === 'overline' ? ['  text-transform: uppercase;'] : []),
      ...(t.fontFeature ? ['  font-variant-numeric: tabular-nums;'] : []),
      '}',
      '',
    );
  }
  return out.join('\n');
}
