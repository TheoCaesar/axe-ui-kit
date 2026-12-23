import {
  attachSliderDrag,
  cx,
  getSliderClassName,
  getSliderIds,
  getSliderKeyValue,
  getSliderMarks,
  getSliderPosition,
  getSliderPositionStyle,
  getSliderRangeAttributes,
  getSliderThumbAttributes,
  getSliderThumbLabel,
  isSliderLocked,
  moveSliderThumb,
  resolveSliderOptions,
  showsSliderError,
  toSliderValues,
  type SliderOptions,
  type SliderValue,
} from "@nexa-ui/core";
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

/** What the callbacks give back: a number for one thumb, a list for more. */
export type SliderChange<T extends SliderValue> = T extends readonly number[] ? number[] : number;

export interface SliderProps<T extends SliderValue = number>
  extends SliderOptions, Omit<HTMLAttributes<HTMLDivElement>, "color" | "defaultValue" | "prefix"> {
  /** A number, or a list with one number per thumb: `[20, 60]`. */
  value?: T;
  defaultValue?: T;
  /** Called on every change, also while dragging. */
  onValueChange?: (value: SliderChange<T>) => void;
  /** Called when the user lets go or presses a key. For slow work, such as loading results. */
  onValueCommit?: (value: SliderChange<T>) => void;
  /** Visible label; also the accessible name. Without it, pass `aria-label`. */
  label?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  /** Shows the value at the end of the label. */
  showValue?: boolean;
  /** Turns a value into text, on screen and for screen readers: `(v) => \`€${v}\``. */
  formatValue?: (value: number) => string;
  /** Names of the thumbs. Default for two: "Minimum" and "Maximum". */
  thumbLabels?: readonly string[];
  /** Content before and after the slider, such as icons. */
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Name for forms. One hidden input is rendered per thumb. */
  name?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Pick a number by dragging, or a range with two or more thumbs.
 *
 *   <Slider label="Volume" defaultValue={40} />
 *   <Slider label="Price" value={price} onValueChange={setPrice} formatValue={(v) => `€${v}`} />   price = [20, 80]
 */
export function Slider<T extends SliderValue = number>({
  min,
  max,
  step,
  largeStep,
  minDistance,
  marks,
  size,
  color,
  vertical,
  reversed,
  track,
  origin,
  bubble,
  disabled,
  readOnly,
  invalid,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  label,
  helperText,
  errorText,
  showValue,
  formatValue = String,
  thumbLabels,
  prefix,
  suffix,
  name,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: SliderProps<T>) {
  const options: SliderOptions = {
    min,
    max,
    step,
    largeStep,
    minDistance,
    marks,
    size,
    color,
    vertical,
    reversed,
    track,
    origin,
    bubble,
    disabled,
    readOnly,
    invalid,
  };
  const o = resolveSliderOptions(options);
  const isList = Array.isArray(valueProp ?? defaultValue);
  const toValue = (values: readonly number[]) => (isList ? [...values] : values[0]) as SliderChange<T>;
  const [raw, setValue] = useControllableState<SliderValue | undefined>({
    value: valueProp,
    defaultValue,
    onChange: (next) => onValueChange?.(next as SliderChange<T>),
  });
  const values = useMemo(() => toSliderValues(raw, { min, max }), [raw, min, max]);
  const [dragging, setDragging] = useState<number | null>(null);
  const controlRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const baseId = useId();
  const ids = getSliderIds(baseId);
  const parts = { label: label != null, helperText: helperText != null, errorText: errorText != null };
  const showError = showsSliderError(options, parts);

  const getThumbs = () => [...(railRef.current?.querySelectorAll<HTMLElement>("[role=slider]") ?? [])];
  const isRtl = () => !!controlRef.current && getComputedStyle(controlRef.current).direction === "rtl";
  const latest = useLatest({
    getState: () => ({ values, options, rtl: isRtl(), rail: railRef.current!.getBoundingClientRect() }),
    getThumbIndex: (target: unknown) => getThumbs().findIndex((thumb) => thumb.contains(target as Node)),
    onActive: (index: number | null) => {
      if (index !== null) getThumbs()[index]?.focus({ preventScroll: true });
      setDragging(index);
    },
    onChange: (next: readonly number[]) => setValue(toValue(next)),
    onCommit: (next: readonly number[]) => onValueCommit?.(toValue(next)),
  });
  useLayoutEffect(() => {
    if (!controlRef.current) return;
    return attachSliderDrag(controlRef.current, {
      getState: () => latest.current.getState(),
      getThumbIndex: (target) => latest.current.getThumbIndex(target),
      onActive: (index) => latest.current.onActive(index),
      onChange: (next) => latest.current.onChange(next),
      onCommit: (next) => latest.current.onCommit(next),
    });
  }, [latest]);

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.defaultPrevented || isSliderLocked(options)) return;
    const wanted = getSliderKeyValue(event, values[index]!, options, isRtl());
    if (wanted === null) return;
    event.preventDefault();
    const next = moveSliderThumb(values, index, wanted, options);
    if (next === values) return;
    setValue(toValue(next));
    onValueCommit?.(toValue(next));
  };

  const { style: rangeStyle, ...rangeEdges } = getSliderRangeAttributes(values, options);
  const inverted = o.track === "inverted" ? "" : undefined;
  return (
    <div
      {...rest}
      className={cx(getSliderClassName(options), className)}
      // Several thumbs belong together under one name.
      role={values.length > 1 ? "group" : rest.role}
      aria-label={values.length > 1 && label == null ? ariaLabel : undefined}
      aria-labelledby={values.length > 1 ? (label != null ? ids.label : ariaLabelledBy) : undefined}
    >
      {(label != null || showValue) && (
        <div className="nexa-slider__header">
          {label != null && (
            <span className="nexa-slider__label" id={ids.label}>
              {label}
            </span>
          )}
          {showValue && (
            <span className="nexa-slider__value" aria-hidden="true">
              {values.map(formatValue).join(" – ")}
            </span>
          )}
        </div>
      )}
      <div className="nexa-slider__row">
        {prefix != null && <span className="nexa-slider__prefix">{prefix}</span>}
        <div className="nexa-slider__control" ref={controlRef}>
          <div className="nexa-slider__rail" ref={railRef}>
            <div className="nexa-slider__track" data-inverted={inverted} />
            <div
              className="nexa-slider__range"
              {...rangeEdges}
              data-inverted={inverted}
              style={rangeStyle as CSSProperties}
            />
            {getSliderMarks(values, options).map((mark) => (
              <span
                key={mark.value}
                className="nexa-slider__mark"
                data-active={mark.active ? "" : undefined}
                style={getSliderPositionStyle(mark.position) as CSSProperties}
                aria-hidden="true"
              >
                {mark.label && <span className="nexa-slider__mark-label">{mark.label}</span>}
              </span>
            ))}
            {values.map((value, index) => {
              const text = formatValue(value);
              const thumbLabel = getSliderThumbLabel(index, values.length, thumbLabels);
              return (
                <div
                  key={index}
                  {...getSliderThumbAttributes(options, baseId, values, index, {
                    ...parts,
                    thumbLabel: thumbLabel ?? (label == null && !ariaLabelledBy ? ariaLabel : undefined),
                    labelledBy: ariaLabelledBy,
                    valueText: text,
                  })}
                  className="nexa-slider__thumb"
                  data-dragging={dragging === index ? "" : undefined}
                  style={getSliderPositionStyle(getSliderPosition(value, options)) as CSSProperties}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  {o.bubble !== "off" && (
                    <span className="nexa-slider__bubble" aria-hidden="true">
                      {text}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {suffix != null && <span className="nexa-slider__suffix">{suffix}</span>}
      </div>
      {(showError || helperText != null) && (
        <div className="nexa-slider__footer">
          {showError ? (
            <p className="nexa-slider__error" id={ids.error}>
              {errorText}
            </p>
          ) : (
            <p className="nexa-slider__helper" id={ids.helper}>
              {helperText}
            </p>
          )}
        </div>
      )}
      {name &&
        values.map((value, index) => (
          <input key={index} type="hidden" name={name} value={value} disabled={disabled} />
        ))}
    </div>
  );
}
