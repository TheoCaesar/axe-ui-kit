---
"@nexa-ui/tokens": minor
---

Add `createTheme`: makes all shades for the light and dark theme from one or two brand colours, with readable text on each.
`themeToCss` writes the CSS, `checkContrast` measures it against WCAG AA, and `suggestAccents` finds a second colour. Five ready-made
themes: `@nexa-ui/tokens/themes/finance.css`, `ocean`, `forest`, `sunset` and `graphite`. `--nexa-space-density` makes fields, rows and bars
lower or higher. Nothing changes for apps that don't use these.
