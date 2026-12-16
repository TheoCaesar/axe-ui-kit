import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import onlyWarn from "eslint-plugin-only-warn";
import turboPlugin from "eslint-plugin-turbo";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Shared ESLint config for every package in the repo.
 * - @eslint/js: JavaScript best practices
 * - typescript-eslint: TypeScript-aware rules (parses .ts files)
 * - eslint-config-prettier: turns off style rules that Prettier owns
 * - only-warn: reports problems as warnings; `--max-warnings 0` in each
 *   package still fails the lint task, but editors stay calm while typing
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const config = [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { turbo: turboPlugin, onlyWarn },
    rules: {
      "turbo/no-undeclared-env-vars": "warn",
      "@typescript-eslint/consistent-type-imports": "warn",
    },
  },
  {
    ignores: ["dist/**", "storybook-static/**", "coverage/**", "node_modules/**"],
  },
];
