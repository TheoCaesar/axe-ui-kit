import { describe, expect, it } from "vitest";
import {
  formatStatValue,
  getStatChange,
  getStatClassName,
  getStatGroupClassName,
  getStatTone,
  getStatTrend,
} from "./stat";

describe("formatStatValue", () => {
  it("writes numbers for the language and leaves text alone", () => {
    expect(formatStatValue(12480, "en-US")).toBe("12,480");
    expect(formatStatValue(12480, "de-DE")).toBe("12.480");
    expect(
      formatStatValue(12480, "en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }),
    ).toBe("€12,480");
    expect(formatStatValue("3h 20m", "en-US")).toBe("3h 20m");
  });
});

describe("getStatChange", () => {
  it("shows a percentage without a sign, and says the direction", () => {
    const change = getStatChange(12.54, {}, { locale: "en-US" });
    expect(change).toMatchObject({ trend: "up", tone: "good", text: "12.5%", label: "Up" });
    expect(change.className).toBe("nexa-stat__change nexa-stat__change--good");
    expect(getStatChange(-3, {}, { locale: "en-US" })).toMatchObject({
      trend: "down",
      tone: "bad",
      text: "3%",
      label: "Down",
    });
    expect(getStatChange(0).trend).toBe("flat");
  });

  it("can be good news when it goes down, or have no meaning", () => {
    expect(getStatChange(-8, { goodWhen: "down" }).tone).toBe("good");
    expect(getStatTone("up", "down")).toBe("bad");
    expect(getStatTone("up", "none")).toBe("neutral");
    expect(getStatTone(getStatTrend(0), "up")).toBe("neutral");
  });

  it("takes another format, texts and look", () => {
    const change = getStatChange(
      -1200,
      { changeVariant: "badge" },
      { locale: "en-US", format: { maximumFractionDigits: 0 }, labels: { down: "Omlaag" } },
    );
    expect(change.text).toBe("1,200");
    expect(change.label).toBe("Omlaag");
    expect(change.className).toContain("nexa-stat__change--badge");
  });
});

describe("class names", () => {
  it("builds BEM classes", () => {
    expect(getStatClassName()).toBe("nexa-stat nexa-stat--md nexa-stat--start");
    expect(getStatClassName({ size: "lg", align: "center" })).toBe(
      "nexa-stat nexa-stat--lg nexa-stat--center",
    );
    expect(getStatGroupClassName()).toBe("nexa-stat-group nexa-stat-group--plain");
    expect(getStatGroupClassName({ variant: "cards" })).toBe("nexa-stat-group nexa-stat-group--cards");
  });
});
