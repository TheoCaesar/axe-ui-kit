import {
  CHIP_CHECK_ICON_PATH,
  CHIP_REMOVE_ICON_PATH,
  attachChipGroup,
  cx,
  getChipClassName,
  getChipGroupClassName,
  getChipIds,
  getChipRemoveAttributes,
  isChipRemoveKey,
  toggleChipValue,
  type ChipGroupOptions,
  type ChipLook,
  type ChipOptions,
} from "@nexa-ui/core";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
} from "react";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

interface ChipGroupContextValue {
  look: ChipLook;
  disabled: boolean;
  selectable: boolean;
  value: readonly string[];
  toggle: (value: string) => void;
}
const ChipGroupContext = createContext<ChipGroupContextValue | null>(null);

export interface ChipProps extends ChipOptions, Omit<HTMLAttributes<HTMLSpanElement>, "color" | "onClick"> {
  /** Icon or avatar before the text. */
  start?: ReactNode;
  /** Makes the chip a button. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Makes the chip a link. */
  href?: string;
  /** Makes the chip a filter that can be on or off. */
  selectable?: boolean;
  /** Whether it is on, when you control it yourself. */
  selected?: boolean;
  /** On at the start, when the component keeps it. */
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** Leaves out the tick of a chip that is on. */
  hideCheck?: boolean;
  /** Shows a × button. Called when it is pressed, and for Delete and Backspace. Take the chip away yourself. */
  onRemove?: () => void;
  /** Name of the × button. The text of the chip is added to it. */
  removeLabel?: string;
  /** What the chip stands for in a ChipGroup with a `selection`. */
  value?: string;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A small label that can be pressed, switched on or removed. Also known as a tag.
 *
 *   <Chip>Design</Chip>
 *   <Chip onClick={addToCalendar} start={<CalendarIcon />}>Add to calendar</Chip>
 *   <Chip selectable defaultSelected>In stock</Chip>
 *   <Chip onRemove={() => remove(tag)}>{tag}</Chip>
 */
export function Chip({
  variant,
  color,
  size,
  shape,
  bordered,
  disabled: disabledProp,
  start,
  onClick,
  href,
  selectable: selectableProp,
  selected: selectedProp,
  defaultSelected = false,
  onSelectedChange,
  hideCheck,
  onRemove,
  removeLabel = "Remove",
  value,
  children,
  className,
  onKeyDown,
  ...rest
}: ChipProps) {
  const group = useContext(ChipGroupContext);
  const inGroup = !!group?.selectable && value !== undefined;
  const [own, setOwn] = useControllableState({
    value: selectedProp,
    defaultValue: defaultSelected,
    onChange: onSelectedChange,
  });
  const selectable = inGroup || !!selectableProp;
  const selected = inGroup ? group.value.includes(value) : selectable && own;
  const disabled = disabledProp || !!group?.disabled;
  const interactive = selectable || href != null || onClick != null;
  const ids = getChipIds(useId());

  const look = group?.look;
  const options: ChipOptions = {
    variant: variant ?? look?.variant,
    color: color ?? look?.color,
    size: size ?? look?.size,
    shape: shape ?? look?.shape,
    bordered: bordered ?? look?.bordered,
    disabled,
  };
  const content = (
    <>
      {selected && !hideCheck ? (
        <span className="nexa-chip__start" aria-hidden="true">
          <PathIcon d={CHIP_CHECK_ICON_PATH} />
        </span>
      ) : (
        start != null && <span className="nexa-chip__start">{start}</span>
      )}
      <span className="nexa-chip__label" id={ids.label}>
        {children}
      </span>
    </>
  );
  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    onKeyDown?.(event);
    if (!onRemove || disabled || event.defaultPrevented || !isChipRemoveKey(event.key)) return;
    event.preventDefault();
    onRemove();
  };

  return (
    // The keys come from the buttons inside; the span itself can't be focused.
    <span
      {...rest}
      className={cx(
        getChipClassName(options, { interactive, selected, removable: onRemove != null }),
        className,
      )}
      onKeyDown={handleKeyDown}
    >
      {href != null && !selectable ? (
        <a
          className="nexa-chip__main"
          // A link has no `disabled`. Without an address it can't be followed or focused.
          href={disabled ? undefined : href}
          aria-disabled={disabled || undefined}
          role={disabled ? "link" : undefined}
          onClick={disabled ? undefined : onClick}
        >
          {content}
        </a>
      ) : interactive ? (
        <button
          type="button"
          className="nexa-chip__main"
          disabled={disabled}
          aria-pressed={selectable ? selected : undefined}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented) return;
            if (inGroup) group.toggle(value);
            else if (selectable) setOwn(!selected);
          }}
        >
          {content}
        </button>
      ) : (
        <span className="nexa-chip__main">{content}</span>
      )}
      {onRemove && (
        <button
          className="nexa-chip__remove"
          {...getChipRemoveAttributes(ids, removeLabel, disabled)}
          onClick={onRemove}
        >
          <PathIcon d={CHIP_REMOVE_ICON_PATH} />
        </button>
      )}
    </span>
  );
}

export interface ChipGroupProps
  extends ChipGroupOptions, Omit<HTMLAttributes<HTMLDivElement>, "color" | "defaultValue"> {
  /** The chosen values, when you control them yourself. A list, also when only one can be chosen. */
  value?: readonly string[];
  /** Chosen at the start, when the component keeps it. */
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
  ref?: Ref<HTMLDivElement>;
}

const NONE: readonly string[] = [];

/**
 * Chips that belong together, with an optional choice. Give it an `aria-label`.
 *
 *   <ChipGroup aria-label="Size" selection="single" defaultValue={["m"]}>
 *     <Chip value="s">Small</Chip>
 *     <Chip value="m">Medium</Chip>
 *   </ChipGroup>
 *
 * When a chip is removed, keyboard focus moves to the next one.
 */
export function ChipGroup({
  variant,
  color,
  size,
  shape,
  bordered,
  selection,
  allowEmpty,
  overflow,
  disabled = false,
  value: valueProp,
  defaultValue = NONE,
  onValueChange,
  className,
  ref,
  ...rest
}: ChipGroupProps) {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const root = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(root, ref), [ref]);
  useEffect(() => attachChipGroup(root.current!), []);

  const context = useMemo<ChipGroupContextValue>(
    () => ({
      look: { variant, color, size, shape, bordered },
      disabled,
      selectable: selection === "single" || selection === "multiple",
      value,
      toggle: (one) => setValue(toggleChipValue(value, one, { selection, allowEmpty })),
    }),
    [variant, color, size, shape, bordered, disabled, selection, allowEmpty, value, setValue],
  );
  return (
    <ChipGroupContext value={context}>
      <div
        role="group"
        tabIndex={-1}
        {...rest}
        ref={mergedRef}
        className={cx(getChipGroupClassName({ overflow }), className)}
      />
    </ChipGroupContext>
  );
}
