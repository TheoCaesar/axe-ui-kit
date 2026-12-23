import { describe, expect, it } from "vitest";
import {
  STEPPER_LABELS,
  clampStep,
  getStepClassName,
  getStepIndicator,
  getStepStatus,
  getStepStatusText,
  getStepperClassName,
  isStepClickable,
} from "./stepper";

describe("step state", () => {
  it("derives the status from the current step", () => {
    expect([0, 1, 2].map((i) => getStepStatus(i, 1))).toEqual(["complete", "current", "upcoming"]);
    expect(getStepStatus(2, 3)).toBe("complete"); // all done
    expect(getStepStatus(0, 1, false)).toBe("upcoming"); // skipped
    expect(getStepStatus(2, 1, true)).toBe("complete");
  });
  it("picks the indicator: error, loading, check, number", () => {
    expect(getStepIndicator("complete", { error: true })).toBe("error");
    expect(getStepIndicator("current", { loading: true })).toBe("loading");
    expect(getStepIndicator("complete")).toBe("check");
    expect(getStepIndicator("upcoming")).toBe("number");
    expect(getStepStatusText("check", STEPPER_LABELS)).toBe("Completed");
    expect(getStepStatusText("number", STEPPER_LABELS)).toBeNull();
  });
  it("clamps to the number of steps", () => {
    expect(clampStep(-1, 3)).toBe(0);
    expect(clampStep(9, 3)).toBe(3);
  });
});

describe("isStepClickable", () => {
  it("only goes back in a linear stepper", () => {
    expect(isStepClickable(0, 1)).toBe(false);
    expect(isStepClickable(0, 1, { clickable: true })).toBe(true);
    expect(isStepClickable(2, 1, { clickable: true })).toBe(false);
    expect(isStepClickable(2, 1, { clickable: true, linear: false })).toBe(true);
    expect(isStepClickable(0, 1, { clickable: true }, { disabled: true })).toBe(false);
  });
});

describe("class names", () => {
  it("reflect options and state", () => {
    expect(getStepperClassName({ labelPosition: "bottom" })).toBe(
      "nexa-stepper nexa-stepper--horizontal nexa-stepper--solid nexa-stepper--md nexa-stepper--label-bottom",
    );
    expect(getStepperClassName({ orientation: "vertical", labelPosition: "bottom" })).not.toContain("bottom");
    expect(getStepClassName("current", { error: true })).toBe(
      "nexa-stepper__step nexa-stepper__step--current nexa-stepper__step--error",
    );
  });
});
