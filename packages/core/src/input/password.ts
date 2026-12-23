import { cx } from "../utils/cx";

/**
 * Headless Password field: an Input with a show/hide toggle, an optional
 * requirements checklist and an optional strength meter (like PrimeNG's
 * Password and MUI's password TextField).
 *
 * Anatomy:
 *
 *   div.nexa-password                       root
 *     div.nexa-input …                      the normal Input, type password/text
 *       button.nexa-password__toggle        in the Input's suffix slot
 *     div.nexa-password__strength           optional
 *       div.nexa-password__meter            role="meter", 4 segments
 *       span.nexa-password__strength-label  "Strength: Good"
 *     ul.nexa-password__rules               optional checklist
 *       li.nexa-password__rule(--met)
 *     span.nexa-password__status            visually hidden, aria-live="polite"
 *
 * Accessibility: the checklist is linked to the input with aria-describedby,
 * so screen readers read the requirements when the field is focused. While
 * typing, only a short summary ("3 of 5 requirements met") is announced,
 * through the polite live region, and only when that count changes, so the
 * user is not interrupted on every keystroke.
 */

/** One requirement. `test` gets the current password. */
export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

/** Ready-made rules. Pass your own `label` to translate them. */
export const passwordRules = {
  minLength: (length = 8, label = `At least ${length} characters`): PasswordRule => ({
    id: "min-length",
    label,
    test: (v) => v.length >= length,
  }),
  lowercase: (label = "A lowercase letter"): PasswordRule => ({
    id: "lowercase",
    label,
    test: (v) => /\p{Ll}/u.test(v),
  }),
  uppercase: (label = "An uppercase letter"): PasswordRule => ({
    id: "uppercase",
    label,
    test: (v) => /\p{Lu}/u.test(v),
  }),
  number: (label = "A number"): PasswordRule => ({ id: "number", label, test: (v) => /\d/.test(v) }),
  symbol: (label = "A symbol, such as ! or #"): PasswordRule => ({
    id: "symbol",
    label,
    test: (v) => /[^\p{L}\p{N}\s]/u.test(v),
  }),
  /** Any custom check, e.g. `passwordRules.custom("no-name", "Does not contain your name", v => !v.includes(name))`. */
  custom: (id: string, label: string, test: (value: string) => boolean): PasswordRule => ({
    id,
    label,
    test,
  }),
};

/** The usual set: 8+ characters, lower and upper case, a number and a symbol. */
export function getDefaultPasswordRules(): PasswordRule[] {
  return [
    passwordRules.minLength(8),
    passwordRules.lowercase(),
    passwordRules.uppercase(),
    passwordRules.number(),
    passwordRules.symbol(),
  ];
}

export interface PasswordRuleResult {
  id: string;
  label: string;
  met: boolean;
}

export function evaluatePasswordRules(
  value: string | null | undefined,
  rules: readonly PasswordRule[],
): PasswordRuleResult[] {
  const v = value ?? "";
  return rules.map((rule) => ({ id: rule.id, label: rule.label, met: rule.test(v) }));
}

/** True when every rule is met (use it to enable a submit button or as a validator). */
export function arePasswordRulesMet(
  value: string | null | undefined,
  rules: readonly PasswordRule[],
): boolean {
  return evaluatePasswordRules(value, rules).every((r) => r.met);
}

/** Text for the live region: "3 of 5 requirements met", or "All requirements met". */
export function getPasswordRulesSummary(results: readonly PasswordRuleResult[]): string {
  const met = results.filter((r) => r.met).length;
  if (results.length === 0) return "";
  if (met === results.length) return "All requirements met";
  return `${met} of ${results.length} requirements met`;
}

export const PASSWORD_STRENGTH_LEVELS = ["empty", "weak", "fair", "good", "strong"] as const;
export type PasswordStrengthLevel = (typeof PASSWORD_STRENGTH_LEVELS)[number];

export interface PasswordStrength {
  /** 0 (empty) to 4 (strong): how many of the meter's 4 segments are filled. */
  score: 0 | 1 | 2 | 3 | 4;
  level: PasswordStrengthLevel;
}

/**
 * A simple, explainable strength estimate: the share of rules met, plus a
 * bonus for length (length matters most for real-world strength). It is a
 * hint for users, not a security check; for that, use a library such as
 * zxcvbn on the server or client and pass its score to the meter instead.
 */
export function getPasswordStrength(
  value: string | null | undefined,
  rules: readonly PasswordRule[] = getDefaultPasswordRules(),
): PasswordStrength {
  const v = value ?? "";
  if (!v) return { score: 0, level: "empty" };
  const results = evaluatePasswordRules(v, rules);
  const ratio = results.length ? results.filter((r) => r.met).length / results.length : 1;
  let score: 1 | 2 | 3 | 4 = ratio === 1 ? 3 : ratio >= 0.6 ? 2 : 1;
  if (score === 3 && v.length >= 12) score = 4;
  if (score < 4 && v.length >= 16) score = (score + 1) as 2 | 3 | 4;
  return { score, level: PASSWORD_STRENGTH_LEVELS[score] };
}

/** Default words for the strength label; pass your own to translate. */
export const PASSWORD_STRENGTH_LABELS: Record<PasswordStrengthLevel, string> = {
  empty: "Enter a password",
  weak: "Weak",
  fair: "Fair",
  good: "Good",
  strong: "Strong",
};

export function getPasswordClassName(options: { fullWidth?: boolean } = {}): string {
  return cx("nexa-password", options.fullWidth && "nexa-password--full-width");
}

export interface PasswordIds {
  rules: string;
  strength: string;
}

export function getPasswordIds(baseId: string): PasswordIds {
  return { rules: `${baseId}-rules`, strength: `${baseId}-strength` };
}

/**
 * The show/hide button is a toggle button (aria-pressed) with a fixed name,
 * the pattern the APG recommends: "Show password", pressed = visible.
 */
export function getPasswordToggleAttributes(visible: boolean, inputId: string, label = "Show password") {
  return {
    type: "button" as const,
    "aria-label": label,
    "aria-pressed": visible ? ("true" as const) : ("false" as const),
    "aria-controls": inputId,
  };
}

/** Attributes for the strength meter (ARIA 1.2 role="meter"). */
export function getPasswordMeterAttributes(strength: PasswordStrength, label: string) {
  return {
    role: "meter" as const,
    "aria-label": "Password strength",
    "aria-valuemin": 0,
    "aria-valuemax": 4,
    "aria-valuenow": strength.score,
    "aria-valuetext": label,
  };
}
