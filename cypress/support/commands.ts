// Lo que crea cada test, para borrarlo al terminar.
let created: {id: string; authorization: string}[] = [];

// Se entra una vez por archivo. La sesión no se puede guardar y reutilizar con cy.session: Auth0 cambia la cookie
// cada vez que se usa. Por eso los archivos usan testIsolation: false y vuelven al inicio con goHome, sin recargar.
Cypress.Commands.add("login", () => {
  const username = Cypress.env("AUTH0_USERNAME");
  const password = Cypress.env("AUTH0_PASSWORD");
  if (!username || !password) {
    throw new Error("Faltan AUTH0_USERNAME y AUTH0_PASSWORD en el archivo .env (ver README)");
  }

  cy.clearAllCookies();
  cy.visit("/");
  cy.origin(`https://${Cypress.env("AUTH0_DOMAIN")}`, {args: {username, password}}, ({username, password}) => {
    cy.get("input#username").type(username);
    cy.get("input#password").type(password, {log: false});
    cy.get("button[type=submit][name=action]").filter(":visible").click();
  });
  cy.contains("button", "Add Snippet").should("be.visible");
});

// Pasar por Rules cierra lo que haya dejado abierto el test anterior. force: puede haber una ventana delante del menú.
Cypress.Commands.add("goHome", () => {
  cy.contains("header button", "Rules").click({force: true});
  cy.location("pathname").should("eq", "/rules");
  cy.contains("header button", "Snippets").click({force: true});
  cy.contains("button", "Add Snippet").should("be.visible");
});

Cypress.Commands.add("saveNewSnippet", () => {
  cy.intercept("POST", "/api/snippets").as("create");
  cy.contains("button", "Save Snippet").click();
  cy.wait("@create").then(({request, response}) => {
    expect(response?.statusCode).to.eq(201);
    created.push({id: response?.body.id, authorization: String(request.headers.authorization)});
  });
});

Cypress.Commands.add("fillNewSnippet", (name, content) => {
  cy.contains("button", "Add Snippet").click();
  cy.contains("li", "Create snippet").click();
  cy.get("#name").type(name);
  cy.get("[data-testid=add-snippet-code-editor] textarea").type(content, {parseSpecialCharSequences: false});
});

Cypress.Commands.add("openNewSnippet", (name, content) => {
  cy.fillNewSnippet(name, content);
  cy.saveNewSnippet();
  cy.contains("[data-testid=snippet-row]", name).click();
  cy.contains("h4", name).should("be.visible");
});

afterEach(() => {
  created.forEach(({id, authorization}) =>
    // Si el propio test ya lo borró, da 404.
    cy.request({method: "DELETE", url: `/api/snippets/${id}`, headers: {authorization}, failOnStatusCode: false}));
  created = [];
});
