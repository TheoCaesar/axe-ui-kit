import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createThemeStore,
  getNextColorMode,
  getThemeInitScript,
  getThemeSwitchClassName,
} from "./theme-switch";

let dark = false;
let onSystem = () => {};
const storage = new Map<string, string>();
const makeRoot = () => ({
  theme: "",
  setAttribute(name: string, value: string) {
    if (name === "data-nexa-theme") this.theme = value;
  },
});
let root = makeRoot();

beforeEach(() => {
  dark = false;
  storage.clear();
  root = makeRoot();
  vi.stubGlobal("matchMedia", () => ({
    get matches() {
      return dark;
    },
    addEventListener: (_: string, listener: () => void) => (onSystem = listener),
    removeEventListener: () => {},
  }));
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("createThemeStore", () => {
  it("follows the computer until someone chooses", () => {
    const store = createThemeStore({ root });
    const stop = store.subscribe(() => {});
    expect([store.getMode(), root.theme]).toEqual(["system", "light"]);
    dark = true;
    onSystem();
    expect(root.theme).toBe("dark");
    store.setMode("light");
    expect([root.theme, storage.get("nexa-theme")]).toEqual(["light", "light"]);
    stop();
  });

  it("remembers the choice, and tells other switches", () => {
    storage.set("nexa-theme", "dark");
    const [a, b] = [createThemeStore({ root }), createThemeStore({ root })];
    const onChange = vi.fn();
    const stops = [a.subscribe(() => {}), b.subscribe(onChange)];
    expect(b.getMode()).toBe("dark");
    a.setMode("light");
    expect(onChange).toHaveBeenCalledOnce();
    expect(b.getMode()).toBe("light");
    stops.forEach((stop) => stop());
  });

  it("works without storage", () => {
    const store = createThemeStore({ root, storageKey: null, defaultMode: "dark" });
    const stop = store.subscribe(() => {});
    expect(root.theme).toBe("dark");
    store.setMode("light");
    expect(root.theme).toBe("light");
    expect(storage.size).toBe(0);
    stop();
  });
});

describe("theme switch", () => {
  it("goes round", () => {
    expect(getNextColorMode("light")).toBe("system");
    expect(getNextColorMode("dark")).toBe("light");
    expect(getNextColorMode("light", false)).toBe("dark");
    expect(getThemeSwitchClassName({ showLabels: true })).toContain("nexa-theme-switch--labels");
  });

  it("has a script that sets the theme early", () => {
    const setAttribute = vi.fn();
    vi.stubGlobal("document", { documentElement: { setAttribute } });
    storage.set("my-theme", "dark");
    new Function(getThemeInitScript("my-theme"))();
    expect(setAttribute).toHaveBeenLastCalledWith("data-nexa-theme", "dark");
    storage.clear();
    new Function(getThemeInitScript())();
    expect(setAttribute).toHaveBeenLastCalledWith("data-nexa-theme", "light");
    expect(getThemeInitScript("</script>")).not.toContain("</script>");
  });
});
