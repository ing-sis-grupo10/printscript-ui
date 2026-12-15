describe("Home", {testIsolation: false}, () => {
  let name: string;

  before(() => cy.login());

  beforeEach(() => {
    name = `Cypress ${Date.now()}`;
    cy.goHome();
  });

  it("Creates a snippet with the editor", () => {
    cy.fillNewSnippet(name, 'println("hola");');
    cy.saveNewSnippet();

    cy.contains("[data-testid=snippet-row]", name).should("contain", "printscript");
  });

  it("Creates a snippet from a file", () => {
    cy.get("[data-testid=upload-file-input]").selectFile("cypress/fixtures/example_ps.ps", {force: true});
    cy.get("#name").should("have.value", "example_ps").clear();
    cy.get("#name").type(name);
    cy.saveNewSnippet();

    cy.contains("[data-testid=snippet-row]", name).should("be.visible");
  });

  it("Rejects invalid code and says where the error is", () => {
    cy.fillNewSnippet(name, "let x: number = ;");
    cy.contains("button", "Save Snippet").click();

    cy.contains(/Línea 1, columna \d+/).should("be.visible");
  });

  it("Finds a snippet by its name", () => {
    cy.fillNewSnippet(name, 'println("hola");');
    cy.saveNewSnippet();

    cy.get("input[aria-label=search]").type(name);

    cy.get("[data-testid=snippet-row]").should("have.length", 1).and("contain", name);
  });
});
