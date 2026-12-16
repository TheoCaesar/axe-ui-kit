import { defineConfig } from "tsdown";

// Builds the typed JS export (dist/index.js + .d.ts).
// The CSS files are produced afterwards by scripts/build-css.ts.
export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  // Emit dist/index.js + index.d.ts (package is "type": "module", so .js is ESM).
  fixedExtension: false,
});
