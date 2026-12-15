declare namespace Cypress {
  interface Chainable {
    /** Entra con el usuario de prueba y abre la pantalla principal. */
    login(): Chainable<void>
    /** Vuelve a la pantalla principal sin recargar la página. */
    goHome(): Chainable<void>
    /** Abre el formulario de un snippet nuevo y lo completa, sin guardarlo. */
    fillNewSnippet(name: string, content: string): Chainable<void>
    /** Guarda el formulario abierto y anota el snippet para borrarlo al terminar el test. */
    saveNewSnippet(): Chainable<void>
    /** Crea un snippet y abre su detalle. */
    openNewSnippet(name: string, content: string): Chainable<void>
  }
}
