import { defineConfig } from "tsdown";

// tsdown bundles src/index.ts into dist/index.js (ESM) plus dist/index.d.ts.
export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  // Emit dist/index.js + index.d.ts (package is "type": "module", so .js is ESM).
  fixedExtension: false,
});
