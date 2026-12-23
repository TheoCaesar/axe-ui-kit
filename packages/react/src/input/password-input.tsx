import {
  cx,
  evaluatePasswordRules,
  getDefaultPasswordRules,
  getPasswordClassName,
  getPasswordIds,
  getPasswordMeterAttributes,
  getPasswordRulesSummary,
  getPasswordStrength,
  getPasswordToggleAttributes,
  PASSWORD_STRENGTH_LABELS,
  type PasswordRule,
  type PasswordStrengthLevel,
} from "@nexa-ui/core";
import { useId, useMemo, type ReactNode } from "react";
import { useControllableState } from "../utils/use-controllable-state";
import { Input, type InputProps } from "./input";

export interface PasswordInputProps extends Omit<InputProps, "type" | "suffix" | "clearable"> {
  /** Password shown as plain text. Controlled; pair with `onVisibleChange`. */
  visible?: boolean;
  defaultVisible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  /** Accessible name of the show/hide toggle (it is a toggle button: pressed = shown). */
  toggleLabel?: string;
  /** Hide the show/hide button. */
  hideToggle?: boolean;
  /**
   * Requirements checklist under the field. `true` uses the default rules
   * (8+ characters, lower and upper case, a number, a symbol); pass an array
   * for your own (see `passwordRules` in @nexa-ui/core).
   */
  rules?: boolean | PasswordRule[];
  /** Heading read before the checklist. */
  rulesLabel?: ReactNode;
  /** Show the 4-segment strength meter. */
  showStrength?: boolean;
  /** Words for each strength level, for translation. */
  strengthLabels?: Partial<Record<PasswordStrengthLevel, string>>;
  /** Screen-reader suffix for each rule, for translation. */
  ruleStateLabels?: { met: string; unmet: string };
}

/**
 * Password field: the Input with a show/hide toggle, plus an optional live
 * requirements checklist and strength meter. Everything else (label, helper,
 * error, sizes, variants, controlled/uncontrolled value) is the Input's.
 */
export function PasswordInput({
  visible: visibleProp,
  defaultVisible = false,
  onVisibleChange,
  toggleLabel = "Show password",
  hideToggle = false,
  rules: rulesProp,
  rulesLabel = "Password must contain:",
  showStrength = false,
  strengthLabels,
  ruleStateLabels = { met: "met", unmet: "not met" },
  value: valueProp,
  defaultValue = "",
  onValueChange,
  fullWidth,
  className,
  disabled,
  id,
  autoComplete,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: PasswordInputProps) {
  const [visible, setVisible] = useControllableState({
    value: visibleProp,
    defaultValue: defaultVisible,
    onChange: onVisibleChange,
  });
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });

  const rules = useMemo(
    () => (rulesProp === true ? getDefaultPasswordRules() : Array.isArray(rulesProp) ? rulesProp : []),
    [rulesProp],
  );
  const results = evaluatePasswordRules(value, rules);
  const strength = getPasswordStrength(value, rules.length ? rules : undefined);
  const strengthText = { ...PASSWORD_STRENGTH_LABELS, ...strengthLabels }[strength.level];

  const baseId = useId();
  const inputId = id ?? `${baseId}-input`;
  const ids = getPasswordIds(baseId);
  const hasRules = results.length > 0;

  const toggle = hideToggle ? undefined : (
    <button
      {...getPasswordToggleAttributes(visible, inputId, toggleLabel)}
      className="nexa-password__toggle"
      disabled={disabled}
      // Keep focus (and the caret) in the input, as MUI does.
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => setVisible(!visible)}
    >
      {visible ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  );

  return (
    <div className={cx(getPasswordClassName({ fullWidth }), className)}>
      <Input
        {...rest}
        id={inputId}
        type={visible ? "text" : "password"}
        // Password managers and browsers suggest a new password when there are rules.
        autoComplete={autoComplete ?? (hasRules ? "new-password" : "current-password")}
        // Spell checkers would otherwise send the plain text to a service once it is visible.
        spellCheck={false}
        autoCapitalize="off"
        value={value}
        onValueChange={setValue}
        disabled={disabled}
        fullWidth
        suffix={toggle}
        aria-describedby={cx(hasRules && ids.rules, ariaDescribedBy) || undefined}
      />
      {showStrength && (
        <div className="nexa-password__strength" data-level={strength.level} id={ids.strength}>
          <div className="nexa-password__meter" {...getPasswordMeterAttributes(strength, strengthText)}>
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className="nexa-password__segment"
                data-filled={n <= strength.score ? "" : undefined}
              />
            ))}
          </div>
          <span className="nexa-password__strength-label" aria-hidden="true">
            {strengthText}
          </span>
        </div>
      )}
      {hasRules && (
        <>
          <ul
            className="nexa-password__rules"
            id={ids.rules}
            aria-label={typeof rulesLabel === "string" ? rulesLabel : undefined}
          >
            {results.map((rule) => (
              <li key={rule.id} className={cx("nexa-password__rule", rule.met && "nexa-password__rule--met")}>
                <span className="nexa-password__rule-icon" aria-hidden="true">
                  {rule.met ? <CheckIcon /> : <DotIcon />}
                </span>
                <span>
                  {rule.label}
                  <span className="nexa-password__sr-only">
                    : {rule.met ? ruleStateLabels.met : ruleStateLabels.unmet}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {/* Polite live region: it changes only when the met count changes. */}
          <span className="nexa-password__sr-only" aria-live="polite" aria-atomic="true">
            {value ? getPasswordRulesSummary(results) : ""}
          </span>
        </>
      )}
    </div>
  );
}

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

function EyeIcon() {
  return (
    <svg {...svgProps}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg {...svgProps}>
      <path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg {...svgProps}>
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

function DotIcon() {
  return (
    <svg {...svgProps}>
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}
