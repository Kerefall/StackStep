/// <reference types="vite/client" />
declare module 'virtual:js-prelude' {
  const source: string
  export default source
}
declare module 'sql.js/dist/sql-wasm-browser.js' {
  import init from 'sql.js'
  export default init
}
declare module '@fontsource-variable/golos-text'
declare module '@fontsource-variable/jetbrains-mono'
