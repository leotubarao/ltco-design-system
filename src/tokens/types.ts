/** Um token de tipografia do DESIGN.md. */
export interface TypeToken {
  fontFamily: string;
  fontSize: string;
  fontWeight: number | string;
  lineHeight: string;
  letterSpacing: string;
  fontFeature?: string;
}

/** Um papel de movimento: duração, atraso e curva. */
export interface MotionToken {
  duration: string;
  delay: string;
  timingFunction: string;
}

/** Os grupos de tokens do front matter do DESIGN.md (já com as referências resolvidas). */
export interface DesignTokens {
  colors: Record<string, string>;
  typography: Record<string, TypeToken>;
  spacing: Record<string, string>;
  rounded: Record<string, string>;
  components: Record<string, Record<string, string>>;
  duration: Record<string, string>;
  easing: Record<string, string>;
  elevation: Record<string, string>;
  motion: Record<string, MotionToken>;
}

/** Tokens parciais: os geradores aceitam documentos sem todos os grupos. */
export type TokenInput = Partial<DesignTokens>;
