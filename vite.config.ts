import { fileURLToPath, URL } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

/**
 * WorkOS AuthKit settings. `vp dev` uses the project's Staging environment on localhost:5173;
 * builds (what Workers Builds deploys) use Production. The production cookie password is the
 * WORKOS_COOKIE_PASSWORD secret on the Worker, never this file.
 */
const workos = {
  dev: {
    WORKOS_CLIENT_ID: "client_01M9423BHYB4JHWG0WHXKPJ3KJ",
    WORKOS_REDIRECT_URI: "http://localhost:5173/api/auth/callback",
    // Only protects local sessions against the Staging environment.
    WORKOS_COOKIE_PASSWORD: "local-dev-cookie-password-not-a-secret-0000",
  },
  production: {
    WORKOS_CLIENT_ID: "client_01M9423BRZXVK6QGXS4YF22892",
    WORKOS_REDIRECT_URI: "https://cfbcommunity.com/api/auth/callback",
  },
};

/**
 * The Worker's Cloudflare settings live here instead of a wrangler file. The Cloudflare plugin
 * writes them into the build output, and Workers Builds deploys that output on every push to main.
 */
const worker = {
  name: "cfb-community-poll",
  account_id: "8bac5053cc0448ced93c05985636036c",
  main: "./src/server.ts",
  compatibility_date: "2026-02-24",
  compatibility_flags: ["nodejs_compat"],
  workers_dev: true,
  preview_urls: true,
  routes: [
    { pattern: "cfbcommunity.com", custom_domain: true },
    { pattern: "www.cfbcommunity.com", custom_domain: true },
  ],
  d1_databases: [
    {
      binding: "DB",
      database_name: "cfb-community-poll-db",
      database_id: "ab06db27-8461-42c3-bf2c-da1c30769cb3",
      migrations_dir: "db/migrations",
    },
  ],
  observability: { enabled: true },
};

export default defineConfig(({ command }) => {
  const testing = process.env.VITEST === "true";
  const vars = command === "serve" ? workos.dev : workos.production;
  return {
    server: { port: 5173, strictPort: true },
    plugins: testing
      ? []
      : [
          cloudflare({ viteEnvironment: { name: "ssr" }, config: { ...worker, vars } }),
          tailwindcss(),
          tanstackStart(),
          react({ compiler: true }),
        ],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
        "@schema": fileURLToPath(new URL("./db/schema.ts", import.meta.url)),
      },
    },
    test: {
      include: ["src/**/*.test.ts"],
    },
    fmt: {
      ignorePatterns: [
        "dist/**",
        ".wrangler/**",
        ".tanstack/**",
        "db/migrations/**",
        "src/routeTree.gen.ts",
        "package-lock.json",
      ],
      sortImports: true,
      sortTailwindcss: {
        stylesheet: "./src/styles/globals.css",
      },
    },
    lint: {
      ignorePatterns: ["dist/**", ".wrangler/**", ".tanstack/**", "src/routeTree.gen.ts"],
      plugins: ["eslint", "typescript", "unicorn", "oxc", "react", "jsx-a11y", "import", "vitest"],
      options: {
        typeAware: true,
        typeCheck: true,
      },
      rules: {
        "jsx-a11y/control-has-associated-label": ["warn", { depth: 5 }],
      },
    },
  };
});
