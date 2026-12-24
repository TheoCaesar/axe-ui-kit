---
"@nexa-ui/tokens": minor
---

Add `createTheme`: makes all shades for the light and dark theme from one or two brand colours, with readable text on each.
`themeToCss` writes the CSS, `checkContrast` measures it against WCAG AA, and `suggestAccents` finds a second colour. Five ready-made
themes: `@nexa-ui/tokens/themes/finance.css`, `ocean`, `forest`, `sunset` and `graphite`. A theme
can also set the page behind the cards (`--nexa-color-page`), borders, shadows, round buttons, and a font for titles.
That colour may be
see-through, such as `rgb(191 225 246 / 0.45)`, for a lighter page. Components stand out from a coloured page by their own colour, and `checkContrast` measures that too.
`themeToVariables` gives the variables for one element. `--nexa-space-density` makes fields, rows and bars
lower or higher. Nothing changes for apps that don't use these.
