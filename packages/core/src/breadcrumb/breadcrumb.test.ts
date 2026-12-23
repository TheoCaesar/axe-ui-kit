import { describe, expect, it } from "vitest";
import {
  getBreadcrumbClassName,
  getBreadcrumbItemKind,
  getBreadcrumbJsonLd,
  getBreadcrumbLinkAttributes,
  getBreadcrumbSeparator,
  splitBreadcrumb,
} from "./breadcrumb";

describe("splitBreadcrumb", () => {
  const items = ["a", "b", "c", "d", "e", "f"];

  it("shows everything by default", () => {
    expect(splitBreadcrumb(items)).toEqual({ before: items, hidden: [], after: [] });
  });

  it("hides the middle when there are too many", () => {
    expect(splitBreadcrumb(items, { maxItems: 4 })).toEqual({
      before: ["a"],
      hidden: ["b", "c", "d"],
      after: ["e", "f"],
    });
    expect(splitBreadcrumb(items, { maxItems: 6 }).hidden).toEqual([]);
  });

  it("always shows the current page", () => {
    expect(splitBreadcrumb(items, { maxItems: 2, itemsBefore: 0, itemsAfter: 0 })).toEqual({
      before: [],
      hidden: ["a", "b", "c", "d", "e"],
      after: ["f"],
    });
  });

  it("hides nothing when both ends cover all items", () => {
    expect(splitBreadcrumb(items, { maxItems: 2, itemsBefore: 3, itemsAfter: 3 }).hidden).toEqual([]);
  });
});

describe("items", () => {
  it("knows links, buttons and text", () => {
    expect(getBreadcrumbItemKind({ label: "Home", href: "/" }, false)).toBe("link");
    expect(getBreadcrumbItemKind({ label: "Home" }, false)).toBe("button");
    expect(getBreadcrumbItemKind({ label: "Home", href: "/" }, true)).toBe("text");
    expect(getBreadcrumbItemKind({ label: "Home", href: "/", disabled: true }, false)).toBe("text");
  });

  it("marks the current page", () => {
    expect(getBreadcrumbLinkAttributes({ label: "Shoes" }, true)["aria-current"]).toBe("page");
    expect(getBreadcrumbLinkAttributes({ label: "Shoes" }, false)["aria-current"]).toBeUndefined();
  });
});

it("draws named separators and shows other text", () => {
  expect(getBreadcrumbSeparator("chevron").path).toBeTruthy();
  expect(getBreadcrumbSeparator("slash")).toEqual({ text: "/" });
  expect(getBreadcrumbSeparator("›")).toEqual({ text: "›" });
});

it("builds the class name", () => {
  expect(getBreadcrumbClassName({ size: "sm", overflow: "truncate" })).toBe(
    "nexa-breadcrumb nexa-breadcrumb--sm nexa-breadcrumb--underline-hover nexa-breadcrumb--truncate",
  );
});

it("makes structured data that can't end the script element", () => {
  const text = getBreadcrumbJsonLd(
    [{ label: "Home", href: "/" }, { label: "</script>" }],
    "https://example.com",
  );
  expect(text).not.toContain("</script>");
  expect(JSON.parse(text).itemListElement).toEqual([
    { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
    { "@type": "ListItem", position: 2, name: "</script>" },
  ]);
});
