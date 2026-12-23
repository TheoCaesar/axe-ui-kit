import {
  RATING_ICON_PATH,
  cx,
  getInputIds,
  getRatingClassName,
  getRatingItems,
  getRatingLabel,
  isRatingClearKey,
  resolveRatingOptions,
  type RatingOptions,
} from "@nexa-ui/core";
import {
  useId,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import type { FieldProps } from "../listbox/listbox";
import { useControllableState } from "../utils/use-controllable-state";

export interface RatingProps
  extends RatingOptions, FieldProps, Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "color"> {
  /** Controlled value; null means not rated. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  /** The number of stars under the mouse, or null when it left. */
  onHoverChange?: (value: number | null) => void;
  /** The name of a number of stars, such as "Good". Default: "4 of 5". */
  getLabel?: (value: number, max: number) => string;
  /** Show the name next to the stars. */
  showLabel?: boolean;
  /** Your own symbol in place of the star. */
  icon?: ReactNode;
  /** Another symbol for the part that isn't filled. Default: the same, in grey. */
  emptyIcon?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Give a number of stars, or show an average with `readOnly`.
 *
 *   <Rating label="Your rating" value={stars} onValueChange={setStars} />
 *   <Rating readOnly value={4.3} showLabel />
 */
export function Rating({
  size,
  color,
  max: maxProp,
  allowHalf,
  clearable,
  disabled,
  readOnly,
  required,
  invalid,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onHoverChange,
  getLabel = getRatingLabel,
  showLabel = false,
  icon = <StarIcon />,
  emptyIcon = icon,
  label,
  helperText,
  errorText,
  name,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...rest
}: RatingProps) {
  const options: RatingOptions = {
    size,
    color,
    max: maxProp,
    allowHalf,
    clearable,
    disabled,
    readOnly,
    required,
    invalid,
  };
  const { max } = resolveRatingOptions(options);
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [hovered, setHovered] = useState<number | null>(null);
  const ids = getInputIds(useId());
  const showError = !!invalid && errorText != null;
  const describedBy =
    cx(showError ? ids.error : helperText != null && ids.helper, ariaDescribedBy) || undefined;
  const shown = hovered ?? value;
  const items = getRatingItems(shown, options);
  const text = shown === null ? "" : getLabel(shown, max);

  const hover = (next: number | null) => {
    if (next === hovered) return;
    setHovered(next);
    onHoverChange?.(next);
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (!clearable || disabled || !isRatingClearKey(event.key)) return;
    event.preventDefault();
    setValue(null);
  };

  const stars = items.map((item) => (
    <span
      key={item.star}
      className="nexa-rating__item"
      style={{ "--nexa-rating-fill": `${item.fill}%` } as CSSProperties}
    >
      <span className="nexa-rating__icon" aria-hidden="true">
        {emptyIcon}
      </span>
      <span className="nexa-rating__icon nexa-rating__icon--filled" aria-hidden="true">
        {icon}
      </span>
      {!readOnly &&
        item.choices.map((choice) => (
          <input
            key={choice}
            type="radio"
            className={cx("nexa-rating__input", !Number.isInteger(choice) && "nexa-rating__input--half")}
            name={name ?? ids.input}
            value={choice}
            checked={value === choice}
            disabled={disabled}
            required={required}
            aria-label={getLabel(choice, max)}
            onChange={() => setValue(choice)}
            // Pressing the chosen one doesn't change a radio, so take the click.
            onClick={() => clearable && value === choice && setValue(null)}
            onPointerEnter={(event) => event.pointerType === "mouse" && !disabled && hover(choice)}
          />
        ))}
    </span>
  ));

  return (
    <div {...rest} id={id} ref={ref} className={cx(getRatingClassName(options), className)}>
      {label != null && (
        <span className="nexa-input__label" id={ids.label}>
          {label}
          {required && (
            <span className="nexa-input__required" aria-hidden="true">
              *
            </span>
          )}
        </span>
      )}
      <div className="nexa-rating__row">
        {readOnly ? (
          <div
            className="nexa-rating__items"
            role="img"
            id={ids.input}
            aria-label={cx(ariaLabel, getLabel(value ?? 0, max))}
            aria-labelledby={label != null ? `${ids.label} ${ids.input}` : ariaLabelledBy}
            aria-describedby={describedBy}
          >
            {stars}
          </div>
        ) : (
          <div
            className="nexa-rating__items"
            role="radiogroup"
            aria-label={label == null ? ariaLabel : undefined}
            aria-labelledby={label != null ? ids.label : ariaLabelledBy}
            aria-describedby={describedBy}
            aria-required={required || undefined}
            aria-invalid={invalid || undefined}
            aria-disabled={disabled || undefined}
            onPointerLeave={() => hover(null)}
            onKeyDown={handleKeyDown}
          >
            {stars}
          </div>
        )}
        {showLabel && (
          <span className="nexa-rating__text" aria-hidden="true">
            {text}
          </span>
        )}
      </div>
      {(showError || helperText != null) && (
        <div className="nexa-input__footer">
          {showError ? (
            <p className="nexa-input__error" id={ids.error}>
              {errorText}
            </p>
          ) : (
            <p className="nexa-input__helper" id={ids.helper}>
              {helperText}
            </p>
          )}
        </div>
      )}
      {readOnly && name && value !== null && <input type="hidden" name={name} value={value} />}
    </div>
  );
}

function StarIcon() {
  return (
    <svg className="nexa-rating__star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={RATING_ICON_PATH} />
    </svg>
  );
}
