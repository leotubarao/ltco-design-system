/** Ids de <section> que cada rota do site precisa ter (verificado por tests/ui/snap.ts). */
export const PAGE_SECTIONS: Record<string, string[]> = {
  '/': ['visao-geral', 'como-usar'],
  '/componentes/': ['botoes', 'formularios', 'feedback', 'estrutura', 'navegacao', 'tabela', 'sobreposicoes'],
  '/dados/': ['dados', 'paleta-dados'],
  '/slides/': ['slides'],
  '/fundamentos/': ['cores', 'combinacoes', 'tipografia', 'espacamento', 'formas', 'elevacao', 'movimento', 'grid', 'logo'],
};
