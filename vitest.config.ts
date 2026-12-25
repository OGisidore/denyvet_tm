import path from "node:path";
import { defineConfig } from "vitest/config";

/* Mirrors the "@/*" path alias from tsconfig.json so tests import the same
 * way the application does. */
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, ".") },
  },
  test: {
    include: ["lib/**/*.test.ts"],
  },
});
