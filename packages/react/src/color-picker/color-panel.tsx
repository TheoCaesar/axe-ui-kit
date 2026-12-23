import {
  COLOR_EYEDROPPER_ICON_PATH,
  COLOR_PICKER_LABELS,
  COLOR_PICKER_START,
  attachColorArea,
  cx,
  getColorAreaAttributes,
  getColorAreaKeyColor,
  getColorPanelClassName,
  getColorPanelStyle,
  getColorSwatches,
  getColorValue,
  hasEyeDropper,
  isSameColor,
  parseColor,
  pickScreenColor,
  resolveOptions,
  syncColor,
  type ColorPanelOptions,
  type ColorPickerLabels,
  type HSVA,
} from "@nexa-ui/core";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from "react";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

export interface ColorPanelProps
  extends ColorPanelOptions, Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "children"> {
  /** Controlled value, such as "#4f46e5"; null means nothing is chosen. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Called after one of the ready-made colours was chosen. */
  onSwatchChoose?: (value: string) => void;
  /** Replace texts, e.g. to translate them. */
  labels?: Partial<ColorPickerLabels>;
  ref?: Ref<HTMLDivElement>;
}

const neverChanges = () => () => {};

/**
 * The panel of a ColorPicker, for use directly on the page:
 *
 *   <ColorPanel value={color} onValueChange={setColor} alpha swatches={["#4f46e5", "#16a34a"]} />
 */
export function ColorPanel({
  format,
  alpha,
  swatches,
  swatchesOnly = false,
  disabled = false,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onSwatchChoose,
  labels,
  className,
  style,
  ref,
  ...rest
}: ColorPanelProps) {
  const options: ColorPanelOptions = { format, alpha, swatches, swatchesOnly, disabled };
  const texts = resolveOptions(COLOR_PICKER_LABELS, labels);
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: (next) => next !== null && onValueChange?.(next),
  });
  const [color, setColor] = useState(() => syncColor(COLOR_PICKER_START, value, options));
  // A new value from outside: show it.
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    setColor(syncColor(color, value, options));
  }

  const areaRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const change = (next: HSVA) => {
    setColor(next);
    setValue(getColorValue(next, options));
  };
  const latest = useLatest({ color, change, disabled });
  useEffect(() => {
    if (swatchesOnly) return;
    return attachColorArea(areaRef.current!, {
      isDisabled: () => latest.current.disabled,
      onStart: () => thumbRef.current?.focus({ preventScroll: true }),
      onChange: (s, v) => latest.current.change({ ...latest.current.color, s, v }),
    });
  }, [latest, swatchesOnly]);

  // Only known in the browser, so not on a page that a server made.
  const eyedropper = useSyncExternalStore(neverChanges, hasEyeDropper, () => false);

  const handleKeyDown = (event: KeyboardEvent) => {
    const next = disabled ? null : getColorAreaKeyColor(event, color);
    if (!next) return;
    event.preventDefault();
    change(next);
  };
  const pick = async () => {
    const picked = await pickScreenColor();
    if (picked) latest.current.change({ ...picked, a: latest.current.color.a });
  };
  const items = getColorSwatches(swatches);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(getColorPanelClassName(options), className)}
      style={{ ...getColorPanelStyle(color), ...style } as CSSProperties}
    >
      {!swatchesOnly && (
        <>
          <div className="nexa-color-panel__area" ref={areaRef}>
            <div
              ref={thumbRef}
              className="nexa-color-panel__thumb"
              {...getColorAreaAttributes(color, texts, disabled)}
              data-autofocus=""
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="nexa-color-panel__row">
            {eyedropper && (
              <button
                type="button"
                className="nexa-color-panel__eyedropper"
                aria-label={texts.eyedropper}
                disabled={disabled}
                onClick={pick}
              >
                <PathIcon d={COLOR_EYEDROPPER_ICON_PATH} />
              </button>
            )}
            <div className="nexa-color-panel__bars">
              <input
                type="range"
                className="nexa-color-panel__bar nexa-color-panel__bar--hue"
                aria-label={texts.hue}
                min={0}
                max={359}
                value={Math.round(color.h) % 360}
                disabled={disabled}
                onChange={(event) => change({ ...color, h: Number(event.target.value) })}
              />
              {alpha && (
                <input
                  type="range"
                  className="nexa-color-panel__bar nexa-color-panel__bar--alpha"
                  aria-label={texts.alpha}
                  aria-valuetext={`${Math.round(color.a * 100)}%`}
                  min={0}
                  max={100}
                  value={Math.round(color.a * 100)}
                  disabled={disabled}
                  onChange={(event) => change({ ...color, a: Number(event.target.value) / 100 })}
                />
              )}
            </div>
          </div>
        </>
      )}
      {items.length > 0 && (
        <div className="nexa-color-panel__swatches" role="group" aria-label={texts.swatches}>
          {items.map((swatch) => (
            <button
              key={swatch.color}
              type="button"
              className="nexa-color-panel__swatch"
              style={{ "--nexa-color-sample": swatch.color } as CSSProperties}
              aria-label={swatch.label}
              title={swatch.label}
              aria-pressed={isSameColor(swatch.color, value)}
              disabled={disabled}
              onClick={() => {
                const chosen = parseColor(swatch.color);
                if (!chosen) return;
                change(chosen);
                onSwatchChoose?.(getColorValue(chosen, options));
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
