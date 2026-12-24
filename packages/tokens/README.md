# @nexa-ui/tokens

Design tokens and shared component styles for nexa-ui.

```css
@import "@nexa-ui/tokens/nexa-ui.css"; /* tokens + all components */
@import "@nexa-ui/tokens/tokens.css"; /* only the CSS variables */
@import "@nexa-ui/tokens/themes/finance.css"; /* a ready-made theme, after the others. Also: ocean, forest, sunset, graphite. Give your body the background var(--nexa-color-page) */
```

Dark theme: set `data-nexa-theme="dark"` on a container. Tokens are also exported as typed JS: `import { tokens } from "@nexa-ui/tokens"`.

Your own theme, from one or two brand colours. The shades for light and dark are made for you, with readable text:

```ts
import { checkContrast, createTheme, themeToCss } from "@nexa-ui/tokens";

const theme = createTheme({ primary: "#0f766e", accent: "#c2410c" });
themeToCss(theme); // CSS to load after nexa-ui.css
checkContrast(theme); // every contrast, measured against WCAG AA
```

All components and options: [the repository](https://github.com/TheoCaesar/axe-ui-kit#components).

## License

MIT
