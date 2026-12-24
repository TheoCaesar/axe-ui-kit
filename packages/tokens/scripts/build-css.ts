/**
 * Generates the CSS files of @nexa-ui/tokens:
 *   dist/tokens.css            CSS custom properties (light + dark theme)
 *   dist/components/<name>.css component styles, copied from src/components
 *   dist/nexa-ui.css            tokens + every component, in one file
 *   dist/themes/<name>.css     ready-made themes, to load after nexa-ui.css
 *
 * Run with plain Node (24+ runs TypeScript files directly).
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createTheme, themeToCss } from "../src/theme.ts";
import { themePresets } from "../src/themes.ts";
import { header, tokensToCss } from "./tokens-css.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const srcComponents = join(root, "src", "components");
const dist = join(root, "dist");
const distComponents = join(dist, "components");

const tokensCss = tokensToCss();

await mkdir(distComponents, { recursive: true });
await writeFile(join(dist, "tokens.css"), tokensCss);

let bundle = tokensCss;
const files = (await readdir(srcComponents)).filter((f) => f.endsWith(".css")).sort();
for (const file of files) {
  const css = await readFile(join(srcComponents, file), "utf8");
  await writeFile(join(distComponents, file), css);
  bundle += `\n${css}`;
}
await writeFile(join(dist, "nexa-ui.css"), bundle);

const distThemes = join(dist, "themes");
await mkdir(distThemes, { recursive: true });
const themes = Object.entries(themePresets);
for (const [name, options] of themes) {
  await writeFile(join(distThemes, `${name}.css`), header + themeToCss(createTheme(options)));
}

console.log(
  `tokens.css, nexa-ui.css, ${files.length} component and ${themes.length} theme file(s) written to dist/`,
);
