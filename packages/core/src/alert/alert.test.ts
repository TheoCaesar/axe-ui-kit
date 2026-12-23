import { describe, expect, it } from "vitest";
import {
  ALERT_ICON_PATHS,
  ALERT_STATUSES,
  getAlertAttributes,
  getAlertClassName,
  getAlertIds,
  resolveAlertOptions,
} from "./alert";

describe("getAlertClassName", () => {
  it("builds BEM classes", () => {
    expect(getAlertClassName()).toBe("nexa-alert nexa-alert--info nexa-alert--subtle");
    expect(getAlertClassName({ status: "danger", variant: "accent", closable: true })).toBe(
      "nexa-alert nexa-alert--danger nexa-alert--accent nexa-alert--closable",
    );
  });
});

describe("roles", () => {
  it("is assertive for problems and polite for the rest", () => {
    expect(getAlertAttributes({ status: "danger" })).toEqual({ role: "alert", "data-status": "danger" });
    expect(getAlertAttributes({ status: "warning" }).role).toBe("alert");
    expect(getAlertAttributes({ status: "success" }).role).toBe("status");
    expect(getAlertAttributes().role).toBe("status");
  });

  it("can be overridden or removed", () => {
    expect(getAlertAttributes({ status: "info", role: "alert" }).role).toBe("alert");
    expect(getAlertAttributes({ status: "danger", role: "none" })).toEqual({ "data-status": "danger" });
    expect(resolveAlertOptions({ role: undefined, status: "danger" }).role).toBe("alert");
  });
});

describe("parts", () => {
  it("derives ids and has an icon for every status", () => {
    expect(getAlertIds("a")).toEqual({ title: "a-title", description: "a-description" });
    for (const status of ALERT_STATUSES) expect(ALERT_ICON_PATHS[status]).toMatch(/^M/);
  });
});
