declare module 'sucrase/dist/esm/parser/index.js' {
  export interface Token { type: number; start: number; end: number }
  export function parse(input: string, jsx: boolean, typescript: boolean, flow: boolean): { tokens: Token[] }
}
declare module 'sucrase/dist/esm/parser/tokenizer/types.js' {
  export const TokenType: Record<
    'parenL' | 'parenR' | 'braceL' | 'braceR' | 'bracketL' | 'bracketR' | 'dollarBraceL' | 'semi' | 'dot' | 'questionDot' | 'arrow' |
    '_while' | '_for' | '_function', number>
}
