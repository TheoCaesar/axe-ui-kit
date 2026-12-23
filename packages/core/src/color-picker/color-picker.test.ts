import { describe, expect, it, vi } from "vitest";
import { formatColor, isSameColor, parseColor } from "./color";
import {
  attachColorArea,
  commitColorText,
  getColorAreaKeyColor,
  getColorPanelStyle,
  getColorSwatches,
  hasEyeDropper,
  pickScreenColor,
  syncColor,
} from "./color-picker";

describe("colours as text", () => {
  it("reads every way of writing one colour", () => {
    const same = [
      "#4f46e5",
      "4F46E5",
      "#4f46e5ff",
      "rgb(79, 70, 229)",
      "rgb(79 70 229 / 100%)",
      "rgba(79,70,229,1)",
    ];
    for (const text of same) expect([text, formatColor(parseColor(text)!)]).toEqual([text, "#4f46e5"]);
    expect(formatColor(parseColor("#abc")!)).toBe("#aabbcc");
    expect(formatColor(parseColor("hsl(0 100% 50%)")!)).toBe("#ff0000");
    expect(formatColor(parseColor("hsl(120deg, 100%, 25%)")!)).toBe("#008000");
  });

  it("refuses what isn't a colour", () => {
    for (const text of ["", "red-ish", "#12", "#12345", "rgb(1 2)", "rgb(a b c)", null, undefined])
      expect(parseColor(text)).toBeNull();
  });

  it("writes hex, rgb and hsl, with alpha only when needed", () => {
    const color = parseColor("#4f46e580")!;
    expect(formatColor(color)).toBe("#4f46e580");
    expect(formatColor(color, "rgb")).toBe("rgb(79 70 229 / 0.5)");
    expect(formatColor(color, "hsl")).toBe("hsl(243 75% 59% / 0.5)");
    expect(formatColor({ ...color, a: 1 }, "hsl")).toBe("hsl(243 75% 59%)");
  });

  it("gives every colour back unchanged", () => {
    for (let n = 0; n < 0xffffff; n += 40503) {
      const hex = `#${n.toString(16).padStart(6, "0")}`;
      expect(formatColor(parseColor(hex)!)).toBe(hex);
    }
  });

  it("compares colours, not texts", () => {
    expect(isSameColor("#FFF", "rgb(255 255 255)")).toBe(true);
    expect(isSameColor("#fff", null)).toBe(false);
    expect(isSameColor(null, null)).toBe(true);
  });
});

describe("panel", () => {
  const purple = { h: 243, s: 69, v: 90, a: 1 };

  it("keeps the hue when the colour itself has none", () => {
    const black = { ...purple, v: 0 };
    expect(syncColor(black, "#000000")).toBe(black);
    expect(syncColor(purple, "#808080").h).toBe(243);
    expect(syncColor(purple, "#ff0000").h).toBe(0);
    expect(syncColor(purple, null)).toBe(purple);
    expect(syncColor(purple, "nonsense")).toBe(purple);
  });

  it("makes a value of typed text", () => {
    expect(commitColorText("ABC")).toEqual({ ignore: false, value: "#aabbcc" });
    // No see-through colours when that is off.
    expect(commitColorText("#11223344")).toEqual({ ignore: false, value: "#112233" });
    expect(commitColorText("#11223344", { alpha: true })).toEqual({ ignore: false, value: "#11223344" });
    expect(commitColorText(" ")).toEqual({ ignore: false, value: null });
    expect(commitColorText("blurple")).toEqual({ ignore: true });
  });

  it("moves with the keys, and stops at the edges", () => {
    expect(getColorAreaKeyColor({ key: "ArrowRight", shiftKey: false }, purple)!.s).toBe(70);
    expect(getColorAreaKeyColor({ key: "ArrowDown", shiftKey: true }, purple)!.v).toBe(80);
    expect(getColorAreaKeyColor({ key: "PageUp", shiftKey: false }, { ...purple, v: 95 })!.v).toBe(100);
    expect(getColorAreaKeyColor({ key: "Home", shiftKey: false }, purple)!.s).toBe(0);
    expect(getColorAreaKeyColor({ key: "a", shiftKey: false }, purple)).toBeNull();
  });

  it("follows the pointer, also outside the square", () => {
    const area = Object.assign(new EventTarget(), {
      getBoundingClientRect: () => ({ left: 100, top: 100, width: 200, height: 100 }),
      setPointerCapture: vi.fn(),
    });
    const onChange = vi.fn();
    let disabled = false;
    const detach = attachColorArea(area, { isDisabled: () => disabled, onChange });
    const fire = (type: string, clientX: number, clientY: number) =>
      area.dispatchEvent(
        Object.assign(new Event(type), { pointerId: 1, isPrimary: true, button: 0, clientX, clientY }),
      );
    fire("pointermove", 150, 150);
    expect(onChange).not.toHaveBeenCalled();
    fire("pointerdown", 150, 125);
    fire("pointermove", 900, -50);
    expect(onChange.mock.calls).toEqual([
      [25, 75],
      [100, 100],
    ]);
    fire("pointerup", 900, -50);
    fire("pointermove", 150, 150);
    disabled = true;
    fire("pointerdown", 150, 150);
    expect(onChange).toHaveBeenCalledTimes(2);
    detach();
  });

  it("names swatches and gives the styles", () => {
    expect(getColorSwatches(["#fff", { color: "#000", label: "Black" }])).toEqual([
      { color: "#fff", label: "#fff" },
      { color: "#000", label: "Black" },
    ]);
    expect(getColorPanelStyle({ h: 0, s: 100, v: 100, a: 1 })).toEqual({
      "--nexa-color-hue": "hsl(0 100% 50%)",
      "--nexa-color-solid": "rgb(255 0 0)",
      "--nexa-color-x": "100%",
      "--nexa-color-y": "0%",
    });
  });

  it("uses the eyedropper of the browser when there is one", async () => {
    expect(hasEyeDropper()).toBe(false);
    expect(await pickScreenColor()).toBeNull();
    vi.stubGlobal(
      "EyeDropper",
      class {
        open = () => Promise.resolve({ sRGBHex: "#ff0000" });
      },
    );
    expect(hasEyeDropper()).toBe(true);
    expect(formatColor((await pickScreenColor())!)).toBe("#ff0000");
    vi.unstubAllGlobals();
  });
});
