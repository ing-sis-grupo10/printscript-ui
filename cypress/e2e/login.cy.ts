describe("Login", () => {
  it("Asks for a login when there is no session", () => {
    cy.visit("/");

    cy.origin(`https://${Cypress.env("AUTH0_DOMAIN")}`, () => {
      cy.location("pathname").should("include", "/login");
      cy.get("input#username").should("be.visible");
      cy.get("input#password").should("be.visible");
    });
  });

  it("Enters with the test user", () => {
    cy.login();

    cy.location("origin").should("eq", Cypress.config("baseUrl"));
  });
});
