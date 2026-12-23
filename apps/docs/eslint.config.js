import { config } from "@nexa-ui/eslint-config/react";

export default [
  ...config,
  { ignores: [".astro/**", "src/generated/**"] },
  // Comes from Astro, not from the computer.
  { rules: { "turbo/no-undeclared-env-vars": ["warn", { allowList: ["^BASE_URL$"] }] } },
];
