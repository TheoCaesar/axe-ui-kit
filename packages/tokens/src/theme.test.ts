import { describe, expect, it } from "vitest";
import { contrastRatio, flatten, fromOklch, parseColor, toOklch } from "./color";
import {
  checkContrast,
  createTheme,
  suggestAccents,
  themeToCss,
  themeToVariables,
  type ThemeOptions,
} from "./theme";
import { themePresets } from "./themes";
import { darkTokens, tokens } from "./tokens";

const failures = (options: ThemeOptions) =>
  checkContrast(createTheme(options))
    .filter((check) => !check.passes)
    .map((check) => `${check.theme}: ${check.color} on ${check.on} (${check.ratio.toFixed(2)})`);

describe("colours", () => {
  it("reads hex and rgb, and refuses the rest", () => {
    expect(parseColor("#07E")).toEqual({ r: 0, g: 119, b: 238, a: 1 });
    expect(parseColor("rgb(1, 2, 3)")).toEqual({ r: 1, g: 2, b: 3, a: 1 });
    expect(parseColor("rgb(1 2 3 / 50%)").a).toBe(0.5);
    for (const wrong of ["", "teal", "#12", "#12345", "rgb(1 2)"])
      expect(() => parseColor(wrong)).toThrow(/not a colour/);
  });

  it("goes to OKLCH and back without changing the colour", () => {
    for (const color of ["#000000", "#ffffff", "#0f766e", "#facc15", "#ff0000", "#0000ff", "#777777"]) {
      expect(fromOklch(toOklch(color))).toBe(color);
    }
    // Reference value of CSS Color 4 for red.
    const red = toOklch("#ff0000");
    expect(red.l).toBeCloseTo(0.628, 2);
    expect(red.c).toBeCloseTo(0.2577, 2);
    expect(red.h).toBeCloseTo(29.23, 1);
  });

  it("measures contrast as WCAG does", () => {
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21);
    expect(contrastRatio("#fff", "#fff")).toBe(1);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    expect(flatten("rgb(0 0 0 / 0.5)", "#ffffff")).toBe("#808080");
  });
});

describe("createTheme", () => {
  it("keeps the brand colours exactly, and gives lighter ones to the dark theme", () => {
    const { light, dark } = createTheme({ primary: "#0F766E", accent: "#c2410c" });
    expect(light.color?.primary).toBe("#0f766e");
    expect(light.color?.accent).toBe("#c2410c");
    expect(toOklch(dark.color?.primary ?? "").l).toBeGreaterThan(0.69);
    expect(toOklch(dark.color?.primary ?? "").h).toBeCloseTo(toOklch("#0f766e").h, -1);
  });

  it("leaves accent out when there is no second colour", () => {
    expect(Object.keys(createTheme({ primary: "#0f766e" }).light.color ?? {}).join()).not.toContain("accent");
  });

  it("takes own colours for the dark theme", () => {
    const { dark } = createTheme({ primary: "#0f766e", dark: { primary: "#2dd4bf", accent: "#fb923c" } });
    expect(dark.color?.primary).toBe("#2dd4bf");
    expect(dark.color?.accent).toBe("#fb923c");
  });

  it(
    "makes readable text for every colour, and everything stands out from the page",
    { timeout: 30_000 },
    () => {
      for (let hue = 0; hue < 360; hue += 20) {
        for (const l of [0, 0.15, 0.3, 0.45, 0.55, 0.6, 0.65, 0.7, 0.8, 0.9, 1]) {
          for (const c of [0, 0.08, 0.3]) {
            const primary = fromOklch({ l, c, h: hue });
            for (const more of [{}, { neutral: primary }, { neutral: primary, page: "#e8e8e8" }]) {
              const wrong = checkContrast(createTheme({ primary, accent: primary, ...more })).filter(
                // The brand colour itself as a line: that one is up to `adjust`.
                (check) => !check.passes && !(check.color === "primary" || check.color === "accent"),
              );
              expect(wrong, primary).toEqual([]);
            }
            expect(failures({ primary, adjust: true }), `${primary}, adjusted`).toEqual([]);
          }
        }
      }
    },
  );

  it("tells about a brand colour that is hard to see on the page, and can fix it", () => {
    expect(failures({ primary: "#facc15" })).toEqual([expect.stringContaining("light: primary on surface")]);
    expect(createTheme({ primary: "#facc15" }).light.color?.["primary-contrast"]).not.toBe("#ffffff");
    expect(failures({ primary: "#facc15", adjust: true })).toEqual([]);
  });

  it("sets corners, density, numbers and font only when asked", () => {
    const plain = createTheme({ primary: "#0f766e" });
    expect(Object.keys(plain.light)).toEqual(["color"]);
    expect(plain.numbers).toBe("normal");
    const { light } = createTheme({ primary: "#0f766e", radius: 0, density: "compact", font: "Inter" });
    expect(light.radius).toEqual({ sm: "0rem", md: "0rem", lg: "0rem" });
    expect(createTheme({ primary: "#0f766e", radius: 1 }).light.radius?.sm).toBe("0.375rem");
    expect(light.space?.["4"]).toBe("0.875rem");
    expect(light.space?.density).toBe("0.875");
    expect(light.font).toEqual({ family: "Inter" });
  });
});

describe("the look of a theme", () => {
  const primary = "#0f766e";

  it("gives the page its own colour, in the dark theme darker than the cards", () => {
    const { light, dark } = createTheme({ primary, page: "#F8F2E4" });
    expect(light.color?.page).toBe("#f8f2e4");
    expect(toOklch(dark.color?.page ?? "").l).toBeLessThan(toOklch(dark.color?.surface ?? "").l);
    expect(createTheme({ primary, page: "#fff", dark: { page: "#000" } }).dark.color?.page).toBe("#000000");
  });

  it("makes strong borders that are easy to see", () => {
    const { light, dark } = createTheme({ primary, borders: "strong" });
    expect(contrastRatio(light.color?.border ?? "", "#ffffff")).toBeGreaterThan(3);
    expect(contrastRatio(dark.color?.border ?? "", dark.color?.surface ?? "")).toBeGreaterThan(3);
  });

  it("sets shadows in both themes, and lines in their place", () => {
    const soft = createTheme({ primary, shadows: "soft" });
    expect(soft.light.shadow?.md).not.toBe(soft.dark.shadow?.md);
    expect(createTheme({ primary, shadows: "outline" }).dark.shadow?.lg).toBe(
      "0 0 0 1px var(--nexa-color-border)",
    );
    expect(createTheme({ primary, shadows: "default" }).light.shadow).toBeUndefined();
  });

  it("makes round buttons and titles in another font, also in one part of the page", () => {
    const theme = createTheme({ primary, buttons: "pill", headingFont: "Georgia, serif" });
    expect(theme.light.radius).toEqual({ button: "9999px" });
    expect(themeToCss(theme)).toContain("\n.nexa-alert__title,\n.nexa-card__title,");
    expect(themeToCss(theme, { selector: ".shop" })).toContain("\n.shop .nexa-card__title,");
    expect(themeToCss(createTheme({ primary }))).not.toContain("__title");
  });
});

describe("standing out from the page", () => {
  const variables = (theme: ReturnType<typeof createTheme>, mode: "light" | "dark") => {
    const all = themeToVariables(theme, mode);
    return (name: string) => all[`--nexa-color-${name}`] ?? "";
  };

  it("shows badges, alerts, avatars and cards without a border in every ready-made theme", () => {
    for (const [name, options] of Object.entries(themePresets)) {
      const theme = createTheme(options);
      for (const mode of ["light", "dark"] as const) {
        const color = variables(theme, mode);
        const page = color("page");
        for (const kind of ["primary", "accent", "success", "warning", "danger", "info"]) {
          const fill = flatten(color(`${kind}-subtle`), page);
          expect(contrastRatio(fill, page), `${name} ${mode} ${kind}`).toBeGreaterThanOrEqual(1.2);
        }
        expect(contrastRatio(color("panel"), page), `${name} ${mode} panel`).toBeGreaterThanOrEqual(1.08);
      }
    }
  });

  it("puts a see-through page on white, and measures the colour that comes out", () => {
    const pageOf = (page: string) => createTheme({ primary: "#0369a1", page }).light.color?.page;
    expect(pageOf("#80c0ff")).toBe("#80c0ff");
    expect(pageOf("rgb(128 192 255 / 0.5)")).toBe("#c0e0ff");
    expect(pageOf("#80c0ff00")).toBe("#ffffff");
    const measured = (page: string) => checkContrast(createTheme({ primary: "#0369a1", page })).slice(0, 12);
    expect(measured("rgb(128 192 255 / 0.5)")[3]).toEqual(measured("#c0e0ff")[3]);
  });

  it("makes the dark page less colourful with opacity, and puts an own one on the default dark page", () => {
    const darkOf = (page: string, own?: string) =>
      createTheme({ primary: "#0369a1", neutral: "#0369a1", page, dark: { page: own } }).dark.color?.page ??
      "";
    expect(toOklch(darkOf("#80c0ff33")).c).toBeLessThan(toOklch(darkOf("#80c0ff")).c);
    expect(darkOf("#80c0ff", "#00000000")).toBe(darkTokens.color.surface);
  });

  it("gives a panel only on a coloured page", () => {
    const plain = createTheme({ primary: "#0369a1", page: "#ffffff" });
    expect([plain.light.color?.panel, plain.light.space]).toEqual([undefined, undefined]);
    const colored = createTheme({ primary: "#0369a1", page: "#dceefa", density: "compact" });
    expect([colored.light.color?.panel, colored.light.space?.panel]).toEqual(["#ffffff", "0.6563rem"]);
  });

  it("tells about a page that is almost white, because cards disappear on it", () => {
    expect(failures({ primary: "#0369a1", page: "rgb(220 238 250 / 0.2)" })).toEqual([
      expect.stringContaining("light: surface on page"),
    ]);
  });

  it("keeps grey buttons visible on a strong page", () => {
    expect(
      failures({ primary: "#0369a1", page: "#ffcc00" }).filter((one) => one.includes("secondary")),
    ).toEqual([]);
  });

  it("finds a theme where things disappear", () => {
    const theme = createTheme({ primary: "#0369a1", page: "#dceefa" });
    theme.light.color = { ...theme.light.color, "info-subtle": "#e0f2fe", "border-control": "#cbd5e1" };
    const wrong = checkContrast(theme).filter((check) => check.theme === "light" && !check.passes);
    expect(wrong.map((check) => `${check.color} on ${check.on}`)).toEqual(
      expect.arrayContaining(["info-subtle on page", "border-control on page"]),
    );
  });

  it("changes nothing without a theme", () => {
    expect(tokens.space.panel).toBe("0rem");
    expect(tokens.color.panel).toBe("transparent");
    expect(tokens.color["border-filled"]).toBe("transparent");
  });
});

describe("the colours of charts", () => {
  const slots = [1, 2, 3, 4, 5, 6, 7, 8] as const;
  it("start with the one closest to the brand colour, and keep their order", () => {
    const colors = (primary: string) => {
      const { color } = createTheme({ primary }).light;
      return slots.map((slot) => color![`chart-${slot}`]!);
    };
    const [blue, green] = [colors("#1d6fe0"), colors("#1f8a2f")];
    const gap = (one: string, other: string) => Math.abs(toOklch(one).h - toOklch(other).h);
    expect(gap(blue[0]!, "#1d6fe0")).toBeLessThan(20);
    expect(gap(green[0]!, "#1f8a2f")).toBeLessThan(20);
    expect(new Set(blue).size).toBe(8);
    const start = blue.indexOf(green[0]!);
    expect([...blue.slice(start), ...blue.slice(0, start)]).toEqual(green);
  });
  it("can be your own", () => {
    const { color } = createTheme({ primary: "#1d6fe0", charts: ["#7a1fa2", "#00796b"] }).light;
    expect([color!["chart-1"], color!["chart-2"]]).toEqual(["#7a1fa2", "#00796b"]);
    expect(new Set(slots.map((slot) => color![`chart-${slot}`])).size).toBe(8);
  });
  it("has limits that keep any other colour visible, in every theme", () => {
    for (const [name, options] of Object.entries(themePresets)) {
      const theme = createTheme(options);
      for (const mode of ["light", "dark"] as const) {
        const all = { ...(mode === "light" ? tokens : darkTokens).color, ...theme[mode].color } as Record<
          string,
          string
        >;
        const limits = (mode === "light" ? tokens : darkTokens).chart;
        const l = Number(mode === "light" ? limits["lightness-max"] : limits["lightness-min"]);
        for (const c of [0, 0.1, 0.2])
          for (let h = 0; h < 360; h += 30)
            expect(
              contrastRatio(fromOklch({ l, c, h }), all.surface!),
              `${name} ${mode} ${c} ${h}`,
            ).toBeGreaterThan(3);
      }
    }
  });
});

describe("themeToVariables", () => {
  it("has everything, so an element can be light on a dark page", () => {
    const theme = createTheme({ primary: "#0f766e", radius: 1 });
    const light = themeToVariables(theme);
    expect(light["--nexa-color-surface"]).toBe("#ffffff");
    expect(light["--nexa-color-primary"]).toBe("#0f766e");
    const dark = themeToVariables(theme, "dark");
    expect(dark["--nexa-color-surface"]).toBe(theme.dark.color?.surface);
    expect(dark["--nexa-color-overlay"]).toBe(darkTokens.color.overlay);
    expect(dark["--nexa-color-primary"]).toBe(theme.dark.color?.primary);
    expect(dark["--nexa-radius-md"]).toBe("1rem");
  });
});

describe("themeToCss", () => {
  const theme = createTheme({ primary: "#0f766e", numbers: "tabular" });

  it("writes a light and a dark block", () => {
    const css = themeToCss(theme);
    expect(css).toMatch(/^:root \{\n {2}--nexa-color-/);
    expect(css).toContain("--nexa-color-primary: #0f766e;");
    expect(css).toContain("font-variant-numeric: tabular-nums;");
    expect(css).toContain('\n[data-nexa-theme="dark"] {');
    expect(css).not.toContain("accent");
  });

  it("works for a part of the page, where accent follows primary again", () => {
    const css = themeToCss(theme, { selector: ".checkout" });
    expect(css).toMatch(/^\.checkout \{/);
    expect(css).toContain('[data-nexa-theme="dark"] .checkout,\n.checkout[data-nexa-theme="dark"],');
    expect(css.match(/--nexa-color-accent: var\(--nexa-color-primary\);/g)).toHaveLength(2);
  });
});

describe("ready-made themes", () => {
  it.each(Object.entries(themePresets))("%s passes every contrast check", (_, options) => {
    expect(failures(options)).toEqual([]);
  });
});

describe("the default tokens", () => {
  it("have an accent that follows primary, in both themes", () => {
    for (const { color } of [tokens, darkTokens]) {
      expect(color.accent).toBe("var(--nexa-color-primary)");
      expect(color["accent-text"]).toBe("var(--nexa-color-primary-text)");
    }
  });
});

describe("suggestAccents", () => {
  it("gives usable colours, also for grey", () => {
    for (const primary of ["#0f766e", "#777777"]) {
      const colors = suggestAccents(primary).map((one) => one.color);
      expect(new Set(colors).size).toBe(4);
      for (const color of colors) expect(contrastRatio(color, "#ffffff")).toBeGreaterThan(3);
    }
  });
});
