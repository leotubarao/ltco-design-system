/** API global publicada pelo dist/theme-init.js. */
interface LtcoTheme {
  get(): 'auto' | 'light' | 'dark';
  set(mode: string): void;
  resolved(): 'light' | 'dark';
}

interface Window {
  ltcoTheme?: LtcoTheme;
}
