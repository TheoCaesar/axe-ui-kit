import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  // No maps for the types: they would point at src/, which isn't in the npm package.
  dts: { sourcemap: false },
  sourcemap: true,
  clean: true,
  // Emit dist/index.js + index.d.ts (package is "type": "module", so .js is ESM).
  fixedExtension: false,
  // Lets React Server Components apps (Next.js) import the components without a wrapper file.
  banner: { js: '"use client";' },
  // Never bundle React or our own packages: consumers install them once.
  deps: { neverBundle: [/^react/, /^@nexa-ui\//] },
});
