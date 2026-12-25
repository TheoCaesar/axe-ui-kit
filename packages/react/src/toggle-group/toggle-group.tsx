import {
  attachToggleGroup,
  cx,
  getToggleClassName,
  getToggleGroupAttributes,
  getToggleGroupClassName,
  getToggleGroupItemClassName,
  getToggleItemAttributes,
  toggleGroupValue,
  type ToggleGroupOptions,
  type ToggleOptions,
} from "@nexa-ui/core";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type Ref,
} from "react";
import { ToolbarContext } from "../toolbar/context";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

export interface ToggleProps extends ToggleOptions, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  /** Controlled state. */
  pressed?: boolean;
  /** Starting state when uncontrolled. */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A button that stays pressed. Give one with only an icon an `aria-label`.
 *
 *   <Toggle pressed={muted} onPressedChange={setMuted}>Mute</Toggle>
 */
export function Toggle({
  pressed: pressedProp,
  defaultPressed = false,
  onPressedChange,
  variant,
  size,
  color,
  className,
  onClick,
  ...rest
}: ToggleProps) {
  const [pressed, setPressed] = useControllableState({
    value: pressedProp,
    defaultValue: defaultPressed,
    onChange: onPressedChange,
  });
  return (
    <button
      type="button"
      {...rest}
      {...getToggleItemAttributes(pressed)}
      className={cx(getToggleClassName({ variant, size, color }), className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setPressed(!pressed);
      }}
    />
  );
}

interface ToggleGroupContextValue {
  values: readonly string[];
  options: ToggleGroupOptions;
  toggle: (value: string) => void;
}
const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null);

export interface ToggleGroupProps
  extends ToggleGroupOptions, Omit<HTMLAttributes<HTMLDivElement>, "color" | "defaultValue"> {
  /** The buttons that are on. A list, also when only one can be. */
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
  /** Name for forms. One hidden input is rendered per value. */
  name?: string;
  ref?: Ref<HTMLDivElement>;
}

const NONE: readonly string[] = [];

/**
 * Buttons that belong together, to choose one or several. Give it an `aria-label`.
 *
 *   <ToggleGroup aria-label="Align" defaultValue={["left"]} allowEmpty={false}>
 *     <ToggleGroupItem value="left">Left</ToggleGroupItem>
 *     <ToggleGroupItem value="right">Right</ToggleGroupItem>
 *   </ToggleGroup>
 */
export function ToggleGroup({
  value,
  defaultValue = NONE,
  onValueChange,
  name,
  variant,
  size,
  color,
  orientation,
  selection,
  allowEmpty,
  fullWidth,
  loop,
  disabled,
  className,
  children,
  ref,
  ...rest
}: ToggleGroupProps) {
  const [values, setValues] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const options = useMemo<ToggleGroupOptions>(
    () => ({ variant, size, color, orientation, selection, allowEmpty, fullWidth, loop, disabled }),
    [variant, size, color, orientation, selection, allowEmpty, fullWidth, loop, disabled],
  );
  const groupRef = useRef<HTMLDivElement>(null);
  const merged = useMemo(() => mergeRefs(groupRef, ref), [ref]);
  const latest = useLatest(options);
  const inToolbar = useContext(ToolbarContext);

  useEffect(() => {
    const group = groupRef.current;
    // In a Toolbar the arrow keys go through the whole bar.
    if (!group || inToolbar) return;
    return attachToggleGroup(
      group,
      () => latest.current,
      () => getComputedStyle(group).direction === "rtl",
    );
  }, [latest, inToolbar]);

  const context = useMemo(
    () => ({
      values,
      options,
      toggle: (item: string) => setValues(toggleGroupValue(values, item, options)),
    }),
    [values, options, setValues],
  );
  return (
    <>
      <div
        {...rest}
        {...getToggleGroupAttributes(options)}
        ref={merged}
        className={cx(getToggleGroupClassName(options), className)}
      >
        <ToggleGroupContext.Provider value={context}>{children}</ToggleGroupContext.Provider>
      </div>
      {name &&
        values.map((item) => <input key={item} type="hidden" name={name} value={item} disabled={disabled} />)}
    </>
  );
}

export interface ToggleGroupItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  ref?: Ref<HTMLButtonElement>;
}

/** One button of a ToggleGroup. Give one with only an icon an `aria-label`. */
export function ToggleGroupItem({ value, disabled, className, onClick, ...rest }: ToggleGroupItemProps) {
  const group = useContext(ToggleGroupContext);
  if (!group) throw new Error("<ToggleGroupItem> must be used inside <ToggleGroup>.");
  return (
    <button
      type="button"
      {...rest}
      {...getToggleItemAttributes(group.values.includes(value), group.options)}
      disabled={disabled || group.options.disabled}
      className={cx(getToggleGroupItemClassName(group.options), className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) group.toggle(value);
      }}
    />
  );
}
