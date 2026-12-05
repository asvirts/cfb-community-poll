import { fileURLToPath, URL } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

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

export default defineConfig(() => {
  const testing = process.env.VITEST === "true";
  return {
    plugins: testing
      ? []
      : [
          cloudflare({ viteEnvironment: { name: "ssr" }, config: worker }),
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
