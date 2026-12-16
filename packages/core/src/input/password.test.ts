import { describe, expect, it } from "vitest";
import {
  arePasswordRulesMet,
  evaluatePasswordRules,
  getDefaultPasswordRules,
  getPasswordMeterAttributes,
  getPasswordRulesSummary,
  getPasswordStrength,
  getPasswordToggleAttributes,
  passwordRules,
} from "./password";

const rules = getDefaultPasswordRules();

describe("password rules", () => {
  it("checks each default rule", () => {
    const met = (v: string) => Object.fromEntries(evaluatePasswordRules(v, rules).map((r) => [r.id, r.met]));
    expect(met("")).toEqual({
      "min-length": false,
      lowercase: false,
      uppercase: false,
      number: false,
      symbol: false,
    });
    expect(met("abcdefgH1!")).toEqual({
      "min-length": true,
      lowercase: true,
      uppercase: true,
      number: true,
      symbol: true,
    });
    expect(met("ÉCOLE éte")).toMatchObject({ lowercase: true, uppercase: true, symbol: false });
  });

  it("supports custom rules and labels", () => {
    const noName = passwordRules.custom("no-name", "Does not contain your name", (v) => !/ada/i.test(v));
    expect(evaluatePasswordRules("Ada123", [noName])[0]).toEqual({
      id: "no-name",
      label: "Does not contain your name",
      met: false,
    });
    expect(passwordRules.minLength(12).label).toBe("At least 12 characters");
    expect(passwordRules.number("Une chiffre").label).toBe("Une chiffre");
  });

  it("summarises for the live region", () => {
    expect(getPasswordRulesSummary(evaluatePasswordRules("abc", rules))).toBe("1 of 5 requirements met");
    expect(getPasswordRulesSummary(evaluatePasswordRules("abcdefgH1!", rules))).toBe("All requirements met");
    expect(arePasswordRulesMet("abcdefgH1!", rules)).toBe(true);
    expect(arePasswordRulesMet("abc", rules)).toBe(false);
  });
});

describe("getPasswordStrength", () => {
  it("scores from empty to strong", () => {
    expect(getPasswordStrength("")).toEqual({ score: 0, level: "empty" });
    expect(getPasswordStrength("abc").level).toBe("weak");
    expect(getPasswordStrength("abcdefgh1").level).toBe("fair");
    expect(getPasswordStrength("abcdefgH1!").level).toBe("good");
    expect(getPasswordStrength("abcdefgH1!xyz").level).toBe("strong");
    // A long passphrase without symbols still rates well.
    expect(getPasswordStrength("correct horse battery staple").score).toBeGreaterThanOrEqual(2);
  });
});

describe("attributes", () => {
  it("describes the toggle and meter", () => {
    expect(getPasswordToggleAttributes(true, "pw")).toEqual({
      type: "button",
      "aria-label": "Show password",
      "aria-pressed": "true",
      "aria-controls": "pw",
    });
    expect(getPasswordMeterAttributes({ score: 3, level: "good" }, "Good")).toMatchObject({
      role: "meter",
      "aria-valuenow": 3,
      "aria-valuetext": "Good",
    });
  });
});
