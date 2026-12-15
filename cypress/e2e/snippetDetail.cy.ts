const GREETING = `println("hola");
const nombre: string = readInput("Como te llamas?");
println("chau " + nombre);`;

// El editor también usa un <pre>, pero lo marca como oculto para los lectores de pantalla.
const OUTPUT = "pre:not([aria-hidden])";

const editor = () => cy.get(".MuiDrawer-root .npm__react-simple-code-editor__textarea");

describe("Snippet detail", {testIsolation: false}, () => {
  let name: string;

  before(() => cy.login());

  beforeEach(() => {
    name = `Cypress ${Date.now()}`;
    cy.goHome();
  });

  it("Runs a snippet live and answers its input", () => {
    cy.openNewSnippet(name, GREETING);

    cy.get('[aria-label="Run"] button').click();
    cy.contains(OUTPUT, "Como te llamas?").should("contain", "hola").and("not.contain", "chau");
    cy.get('input[placeholder="Type here and press Enter"]').type("Ana{enter}");

    cy.contains(OUTPUT, "chau Ana").should("be.visible");
    cy.get('[aria-label="Run"]').should("exist");
  });

  it("Stops a run", () => {
    cy.openNewSnippet(name, GREETING);

    cy.get('[aria-label="Run"] button').click();
    cy.contains(OUTPUT, "Como te llamas?").should("be.visible");
    cy.get('[aria-label="Stop run"] button').click();

    cy.get('[aria-label="Run"]').should("exist");
  });

  const runTest = (expected: string, result: string) => {
    cy.openNewSnippet(name, GREETING);
    cy.get('[aria-label="Test"]').click();
    cy.get("[data-testid=AddRoundedIcon]").click();
    cy.get("[role=tabpanel]:visible input").eq(0).type("Saluda");
    cy.get("[role=tabpanel]:visible input").eq(1).type("Ana{enter}");
    cy.get("[role=tabpanel]:visible input").eq(2).type(`hola{enter}${expected}{enter}`);
    cy.contains("button", "Save").click();

    cy.contains("[role=tab]", "Saluda").click();
    cy.contains("[role=tabpanel]:visible button", "Test").click();

    cy.contains("[role=tabpanel]:visible pre", "chau Ana").should("be.visible");
    cy.contains(".MuiChip-root", result).should("be.visible");
  };

  it("Passes a test with the expected output", () => runTest("chau Ana", "Pass"));

  it("Fails a test with another output", () => runTest("otra cosa", "Fail"));

  it("Saves changes, and runs only what is saved", () => {
    cy.openNewSnippet(name, 'println("uno");');

    editor().type('{end}{enter}println("dos");');
    cy.get('[aria-label="Save changes before running"] button').should("be.disabled");
    cy.get('[aria-label="Save changes"]').click();

    cy.get('[aria-label="Run"] button').should("be.enabled").click();
    cy.contains(OUTPUT, /uno\s+dos/).should("be.visible");
  });

  it("Formats a snippet", () => {
    cy.openNewSnippet(name, 'let x:number=1;println(x);');

    cy.get('[aria-label="Format"]').click();

    editor().invoke("val").should("match", /;\s*\nprintln/);
  });

  it("Shares a snippet", function () {
    const email = Cypress.env("AUTH0_SHARE_WITH");
    if (!email) this.skip();
    cy.openNewSnippet(name, 'println("hola");');
    cy.intercept("POST", "/api/snippets/*/share").as("share");

    cy.get('[aria-label="Share"]').click();
    cy.contains("label", "Type the user's name").parent().find("input").type(email);
    cy.contains("[role=option]", email).click();
    cy.contains("button", /^Share$/).click();

    cy.wait("@share").its("response.statusCode").should("eq", 200);
    cy.contains("Share your snippet").should("not.exist");
  });

  it("Deletes a snippet", () => {
    cy.openNewSnippet(name, 'println("hola");');

    cy.get('[aria-label="Delete"]').click();
    cy.contains("button", /^Delete$/).click();

    cy.contains("h4", name).should("not.exist");
    cy.contains("[data-testid=snippet-row]", name).should("not.exist");
  });
});
