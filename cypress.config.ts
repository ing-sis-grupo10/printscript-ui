import {defineConfig} from "cypress";
import dotenv from "dotenv";

// .env tiene el usuario de prueba y no se sube. .env.production tiene el dominio de Auth0, que es público.
dotenv.config({path: [".env", ".env.production"]});

export default defineConfig({
  e2e: {
    baseUrl: process.env.FRONTEND_URL ?? "http://localhost:8080",
    // Los pasos que pasan por el login de Auth0 o por varios servicios tardan más que los 4 segundos por defecto.
    defaultCommandTimeout: 15000,
    // Solo lo que usan los tests: lo que se pone acá queda a la vista en el navegador de Cypress.
    env: {
      AUTH0_DOMAIN: process.env.VITE_AUTH0_DOMAIN,
      AUTH0_USERNAME: process.env.AUTH0_USERNAME,
      AUTH0_PASSWORD: process.env.AUTH0_PASSWORD,
      AUTH0_SHARE_WITH: process.env.AUTH0_SHARE_WITH,
    },
  },
});
