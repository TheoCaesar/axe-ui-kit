import {
  COLOR_PICKER_LABELS,
  LISTBOX_CLEAR_ICON_PATH,
  commitColorText,
  cx,
  getColorPickerClassName,
  getInputIds,
  getInputNativeAttributes,
  opensDatePicker,
  resolveOptions,
  showsInputError,
  type ColorPanelOptions,
  type ColorPickerLabels,
  type ColorPickerOptions,
  type FloatingOptions,
} from "@nexa-ui/core";
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from "react";
import { FieldShell, type FieldProps } from "../listbox/listbox";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "../popover/popover";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";
import { ColorPanel } from "./color-panel";

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "prefix" | "type" | "disabled" | "readOnly" | "required"
>;

export interface ColorPickerProps
  extends NativeProps, ColorPickerOptions, Omit<ColorPanelOptions, "disabled">, FloatingOptions, FieldProps {
  /** Controlled value, such as "#4f46e5"; null means empty. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Off: a colour can only be picked, not typed. */
  typeable?: boolean;
  /** Replace texts, e.g. to translate them. */
  labels?: Partial<ColorPickerLabels>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where to render the panel. Default: document.body. */
  container?: HTMLElement | null;
  /** Ref to the text field. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * A text field for a colour, with a panel to pick it.
 *
 *   <ColorPicker label="Brand colour" value={color} onValueChange={setColor} />
 *   <ColorPicker label="Label" swatches={colors} swatchesOnly />
 *
 * `ref` and unknown props go to the text field.
 */
export function ColorPicker({
  variant,
  size,
  disabled,
  readOnly,
  required,
  invalid,
  clearable,
  fullWidth,
  format,
  alpha,
  swatches,
  swatchesOnly = false,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  typeable = !swatchesOnly,
  label,
  helperText,
  errorText,
  name,
  labels,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  container,
  placement = "bottom-start",
  offset = 4,
  crossOffset,
  flip,
  shift,
  collisionPadding,
  strategy,
  className,
  id,
  onKeyDown,
  onClick,
  onBlur,
  ref,
  ...rest
}: ColorPickerProps) {
  const options: ColorPickerOptions = {
    variant,
    size,
    disabled,
    readOnly,
    required,
    invalid,
    clearable,
    fullWidth,
  };
  const panel: ColorPanelOptions = { format, alpha, swatches, swatchesOnly };
  const texts = resolveOptions(COLOR_PICKER_LABELS, labels);
  const locked = !!disabled || !!readOnly;
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  /** What is being typed; null when not typing. */
  const [typed, setTyped] = useState<string | null>(null);
  const controlRef = useRef<HTMLDivElement>(null);
  /** Where focus goes back to; the sample when null. */
  const openerRef = useRef<HTMLElement>(null);

  const ids = getInputIds(useId());
  if (id) ids.input = id;
  const parts = { helperText: helperText != null, errorText: errorText != null };
  const native = getInputNativeAttributes(options, ids, parts);

  const change = (next: string | null) => {
    setTyped(null);
    setValue(next);
  };
  const commit = () => {
    if (typed === null) return;
    const result = commitColorText(typed, panel);
    // Not a colour: back to what it was.
    if (result.ignore) setTyped(null);
    else change(result.value);
  };
  const show = (opener: HTMLElement | null) => {
    if (locked || open) return;
    openerRef.current = opener;
    setOpen(true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || locked) return;
    if (opensDatePicker(event, typeable)) {
      event.preventDefault();
      commit();
      show(event.currentTarget);
    } else if (event.key === "Enter" && typed !== null) {
      // First make it the value; the next Enter sends the form.
      event.preventDefault();
      commit();
    }
  };
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    onBlur?.(event);
    if (document.activeElement !== event.currentTarget) commit();
  };

  return (
    <FieldShell
      className={cx(getColorPickerClassName(options), className)}
      ids={ids}
      label={label}
      helperText={helperText}
      errorText={errorText}
      showError={showsInputError(options, parts)}
      required={required}
      disabled={disabled}
      name={name}
      values={value ? [value] : []}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) show(null);
          else setOpen(false);
        }}
      >
        <PopoverAnchor ref={controlRef} className="nexa-input__control">
          <PopoverTrigger asChild>
            <button
              type="button"
              className="nexa-color-picker__trigger"
              aria-label={texts.open}
              disabled={locked}
            >
              <span
                className="nexa-color-picker__sample"
                data-empty={value ? undefined : ""}
                style={value ? ({ "--nexa-color-sample": value } as CSSProperties) : undefined}
              />
            </button>
          </PopoverTrigger>
          <input
            autoComplete="off"
            spellCheck={false}
            {...rest}
            {...native}
            ref={ref}
            type="text"
            className="nexa-input__native"
            readOnly={readOnly || !typeable}
            value={typed ?? value ?? ""}
            onChange={(event) => setTyped(event.target.value)}
            onKeyDown={handleKeyDown}
            onClick={(event) => {
              onClick?.(event);
              if (!event.defaultPrevented && !typeable) show(event.currentTarget);
            }}
            onBlur={handleBlur}
          />
          {clearable && !locked && value && (
            <button
              type="button"
              className="nexa-date-picker__clear"
              aria-label={texts.clear}
              onClick={() => {
                change(null);
                controlRef.current?.querySelector("input")?.focus();
              }}
            >
              <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
            </button>
          )}
        </PopoverAnchor>
        <PopoverContent
          size="auto"
          modal
          aria-label={texts.open}
          finalFocus={openerRef}
          insideRefs={[controlRef]}
          container={container}
          placement={placement}
          offset={offset}
          crossOffset={crossOffset}
          flip={flip}
          shift={shift}
          collisionPadding={collisionPadding}
          strategy={strategy}
        >
          <ColorPanel
            {...panel}
            value={value}
            onValueChange={change}
            onSwatchChoose={() => swatchesOnly && setOpen(false)}
            labels={labels}
          />
        </PopoverContent>
      </Popover>
    </FieldShell>
  );
}
