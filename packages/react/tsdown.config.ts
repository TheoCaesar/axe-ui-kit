import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  // Emit dist/index.js + index.d.ts (package is "type": "module", so .js is ESM).
  fixedExtension: false,
  // Never bundle React or our own packages: consumers install them once.
  deps: { neverBundle: [/^react/, /^@axe-ui\//] },
});
