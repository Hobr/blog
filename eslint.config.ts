import js from "@eslint/js";
import path from "node:path";
import globals from "globals";
import json from "@eslint/json";
import css from "@eslint/css";
import { defineConfig, includeIgnoreFile } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier/flat";

const gitignorePath = path.resolve(import.meta.dirname, ".gitignore");

let tseslintRecommended: ReturnType<typeof defineConfig> = [];
let hasTsEslint = false;

try {
  const tseslint = (await import("typescript-eslint")).default;
  tseslintRecommended = tseslint.configs.recommended;
  hasTsEslint = true;
} catch {
  // typescript-eslint currently rejects TypeScript 7.0; tsc --noEmit still checks .ts files.
}

export default defineConfig([
  includeIgnoreFile(gitignorePath),
  ...tseslintRecommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      "no-undef": "off",
    },
  },
  {
    files: hasTsEslint
      ? ["**/*.{js,mjs,cjs,ts,mts,cts}"]
      : ["**/*.{js,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["**/*.json"],
    plugins: { json },
    language: "json/json",
    extends: ["json/recommended"],
  },
  {
    files: ["**/*.jsonc"],
    plugins: { json },
    language: "json/jsonc",
    extends: ["json/recommended"],
  },
  {
    files: ["**/*.css"],
    plugins: { css },
    language: "css/css",
    extends: ["css/recommended"],
    rules: {
      // Theme variables come from terminal.css imports and runtime-injected styles.
      "css/no-invalid-properties": "off",
    },
  },
  {
    files: ["src/styles/**/*.css"],
    rules: {
      // Astro view transitions and progressively enhanced CSS features.
      "css/use-baseline": [
        "error",
        {
          allowMediaConditions: ["prefers-reduced-transparency"],
          allowProperties: [
            "backdrop-filter",
            "text-wrap",
            "position-area",
            "position-try-fallbacks",
            "forced-color-adjust",
            "animation-timeline",
            "scrollbar-width",
            "overscroll-behavior",
          ],
          allowSelectors: [
            "selection",
            "view-transition-old",
            "view-transition-new",
            "modal",
          ],
        },
      ],
    },
  },
  eslintConfigPrettier,
]);
