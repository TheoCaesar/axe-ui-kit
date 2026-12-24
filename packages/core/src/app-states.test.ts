import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  COOKIE_CATEGORIES,
  clearCookieChoice,
  getCookieNoticeClassName,
  readCookieChoice,
  saveCookieChoice,
} from "./cookie-notice/cookie-notice";
import { ERROR_PAGE_CODES, ERROR_PAGE_TEXTS, getErrorPageClassName } from "./error-page/error-page";
import { getFeedbackClassName } from "./feedback-prompt/feedback-prompt";
import { getFabClassName } from "./floating-action-button/floating-action-button";
import { getImageClassName, getImageRatio, getImageStatus } from "./image/image";
import { getInlineEditAction, getInlineEditClassName } from "./inline-edit/inline-edit";
import { getLoadingOverlayClassName, setBusy } from "./loading-overlay/loading-overlay";
import { createOfflineTracker, getOfflineBannerClassName, isOnline } from "./offline-banner/offline-banner";
import { getSiteBannerClassName, isSiteBannerDismissed, rememberSiteBanner } from "./site-banner/site-banner";
import { resolveTourTarget } from "./tour/tour";

beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("cookie notice", () => {
  it("keeps the answer, always with the required kinds", () => {
    expect(readCookieChoice()).toBeNull();
    expect(saveCookieChoice(COOKIE_CATEGORIES, "necessary").accepted).toEqual(["necessary"]);
    expect(saveCookieChoice(COOKIE_CATEGORIES, "all").accepted).toHaveLength(3);
    saveCookieChoice(COOKIE_CATEGORIES, ["statistics", "unknown"]);
    expect(readCookieChoice()?.accepted).toEqual(["necessary", "statistics"]);
  });

  it("asks again for a new version, after clearing, and when the storage is broken", () => {
    saveCookieChoice(COOKIE_CATEGORIES, "all");
    expect(readCookieChoice(undefined, 2)).toBeNull();
    clearCookieChoice();
    expect(readCookieChoice()).toBeNull();
    (globalThis as unknown as { localStorage: { setItem(k: string, v: string): void } }).localStorage.setItem(
      "nexa-cookie-choice",
      "{broken",
    );
    expect(readCookieChoice()).toBeNull();
    expect(getCookieNoticeClassName({ placement: "bottom-end" })).toContain("--bottom-end");
  });
});

describe("offline banner", () => {
  it("tells when it is gone, and shortly when it is back", () => {
    vi.useFakeTimers();
    const onStatus = vi.fn();
    const tracker = createOfflineTracker(onStatus, 1000);
    tracker.set(true);
    expect(onStatus).not.toHaveBeenCalled();
    tracker.set(false);
    tracker.set(true);
    vi.advanceTimersByTime(1000);
    expect(onStatus.mock.calls.flat()).toEqual(["offline", "restored", "online"]);
    tracker.set(false);
    tracker.set(true);
    tracker.set(false);
    vi.advanceTimersByTime(5000);
    expect(onStatus).toHaveBeenLastCalledWith("offline");
    tracker.destroy();
  });

  it("believes the browser", () => {
    vi.stubGlobal("navigator", { onLine: false });
    expect(isOnline()).toBe(false);
    vi.stubGlobal("navigator", undefined);
    expect(isOnline()).toBe(true);
    expect(getOfflineBannerClassName()).toBe("nexa-offline nexa-offline--bottom");
  });
});

describe("site banner", () => {
  it("remembers that it was closed", () => {
    expect(isSiteBannerDismissed("news-1")).toBe(false);
    rememberSiteBanner("news-1");
    expect(isSiteBannerDismissed("news-1")).toBe(true);
    expect(isSiteBannerDismissed("news-2")).toBe(false);
    expect(isSiteBannerDismissed(undefined)).toBe(false);
    expect(getSiteBannerClassName({ sticky: true })).toContain("nexa-site-banner--sticky");
  });
});

describe("loading overlay", () => {
  const make = () => {
    const attributes = new Set<string>();
    const button = { focus: vi.fn() };
    const content = {
      contains: (node: unknown) => node === button,
      toggleAttribute: (name: string, on: boolean) =>
        void (on ? attributes.add(name) : attributes.delete(name)),
      setAttribute: (name: string) => void attributes.add(name),
      removeAttribute: (name: string) => void attributes.delete(name),
    };
    const doc: { activeElement: unknown; body: unknown } = { activeElement: button, body: {} };
    return { attributes, button, content, doc };
  };

  it("blocks the content and gives the focus back", () => {
    const { attributes, button, content, doc } = make();
    const done = setBusy(content, doc);
    expect([...attributes].sort()).toEqual(["aria-busy", "inert"]);
    doc.activeElement = doc.body;
    done();
    expect(attributes.size).toBe(0);
    expect(button.focus).toHaveBeenCalledOnce();
    expect(getLoadingOverlayClassName({ blur: true })).toContain("--blur");
  });

  it("leaves the focus alone when the user moved on", () => {
    const { button, content, doc } = make();
    const done = setBusy(content, doc);
    doc.activeElement = {};
    done();
    expect(button.focus).not.toHaveBeenCalled();
  });
});

describe("small ones", () => {
  it("has a text for every error", () => {
    for (const code of ERROR_PAGE_CODES) expect(ERROR_PAGE_TEXTS[code].title).toBeTruthy();
    expect(getErrorPageClassName()).toBe("nexa-error-page nexa-error-page--md");
  });

  it("knows the keys of an inline edit", () => {
    const key = (name: string, extra = {}) => ({ key: name, ctrlKey: false, metaKey: false, ...extra });
    expect(getInlineEditAction(key("Enter"))).toBe("save");
    expect(getInlineEditAction(key("Enter"), true)).toBeNull();
    expect(getInlineEditAction(key("Enter", { ctrlKey: true }), true)).toBe("save");
    expect(getInlineEditAction(key("Escape"))).toBe("cancel");
    expect(getInlineEditAction(key("Enter", { isComposing: true }))).toBeNull();
    expect(getInlineEditClassName({ multiline: true })).toContain("--multiline");
  });

  it("knows proportions and states of an image", () => {
    expect(getImageRatio("16:9")).toBe("16 / 9");
    expect(getImageRatio(1.5)).toBe("1.5");
    expect(getImageRatio(undefined)).toBeUndefined();
    expect(getImageStatus({ complete: false, naturalWidth: 0 })).toBe("loading");
    expect(getImageStatus({ complete: true, naturalWidth: 0 })).toBe("error");
    expect(getImageStatus({ complete: true, naturalWidth: 10 })).toBe("loaded");
    expect(getImageClassName()).toBe("nexa-image nexa-image--cover nexa-image--radius-md");
  });

  it("has classes for the button and the feedback", () => {
    expect(getFabClassName({ extended: true })).toBe(
      "nexa-fab nexa-fab--primary nexa-fab--md nexa-fab--fixed nexa-fab--bottom-end nexa-fab--extended",
    );
    expect(getFeedbackClassName()).toBe("nexa-feedback nexa-feedback--card nexa-feedback--thumbs");
  });

  it("finds the target of a tour step", () => {
    const element = {};
    const doc = { querySelector: (selector: string) => (selector === "#a" ? element : null) };
    expect(resolveTourTarget(doc, "#a")).toBe(element);
    expect(resolveTourTarget(doc, "#b")).toBeNull();
    expect(resolveTourTarget(doc, () => element)).toBe(element);
    expect(resolveTourTarget(doc, undefined)).toBeNull();
  });
});
