import {
  FLOATING_ARROW_CLASS,
  Keys,
  createHoverIntent,
  cx,
  getTooltipClassName,
  getTooltipTriggerAttributes,
  resolveTooltipOptions,
  type FloatingOptions,
  type TooltipOptions,
} from "@nexa-ui/core";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { isFocusVisible } from "../utils/dom";
import { Slot } from "../utils/slot";
import { useControllableState } from "../utils/use-controllable-state";
import { useFloating } from "../utils/use-floating";
import { useLatest } from "../utils/use-latest";

export interface TooltipProps extends TooltipOptions, FloatingOptions {
  /** The text. Nothing is shown when it is empty. */
  content: ReactNode;
  /**
   * The one element the tooltip belongs to. It must accept a ref and event
   * handlers (every component of this kit and every HTML element does).
   */
  children: ReactElement;
  /** Controlled open state. */
  open?: boolean;
  /** Starting state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where to render. Default: document.body. */
  container?: HTMLElement | null;
  className?: string;
  style?: CSSProperties;
}

/**
 * A short hint next to an element, on hover, keyboard focus or long press.
 *
 *   <Tooltip content="Ctrl+S">
 *     <Button>Save</Button>
 *   </Tooltip>
 *   <Tooltip content="Delete" relationship="label" placement="right">
 *     <IconButton />                       the tooltip is the button's name
 *   </Tooltip>
 *
 * A disabled <button> sends no mouse events: wrap it in a <span tabIndex={0}>
 * to explain why it is disabled.
 */
export function Tooltip({
  content,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  container,
  className,
  style,
  variant,
  size,
  arrow,
  openDelay,
  closeDelay,
  interactive,
  relationship,
  disabled,
  placement = "top",
  ...floating
}: TooltipProps) {
  const [openState, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = useId();
  const triggerRef = useRef<HTMLElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);

  const options = resolveTooltipOptions({
    variant,
    size,
    arrow,
    openDelay,
    closeDelay,
    interactive,
    relationship,
    disabled,
  });
  const empty = content == null || content === "" || content === false;
  const open = openState && !empty && !options.disabled;

  const latest = useLatest({ options, empty, open: openState, setOpen });
  const [intent] = useState(() =>
    createHoverIntent({
      getOptions: () => ({
        ...latest.current.options,
        disabled: latest.current.options.disabled || latest.current.empty,
      }),
      isOpen: () => latest.current.open,
      setOpen: (next) => latest.current.setOpen(next),
      grouped: true,
    }),
  );
  useEffect(() => () => intent.destroy(), [intent]);

  useFloating({
    ...floating,
    placement,
    getReference: useCallback(() => triggerRef.current, []),
    floatingRef: tooltipRef,
    arrowRef,
    enabled: open,
    revision: options.arrow,
  });

  // Escape closes the tooltip first, before a dialog around it (capture phase).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== Keys.Escape) return;
      event.preventDefault();
      intent.close();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, intent]);

  const own = children.props as { "aria-describedby"?: string };
  const handlers = {
    onPointerEnter: (event: PointerEvent) => intent.pointerEnter(event.pointerType),
    onPointerLeave: (event: PointerEvent) => intent.pointerLeave(event.pointerType),
    onPointerDown: (event: PointerEvent) =>
      event.pointerType === "touch" ? intent.touchStart() : intent.close(),
    onPointerUp: (event: PointerEvent) => event.pointerType === "touch" && intent.touchEnd(),
    onPointerCancel: (event: PointerEvent) => event.pointerType === "touch" && intent.touchEnd(),
    onFocus: (event: FocusEvent) => isFocusVisible(event.currentTarget) && intent.focus(),
    onBlur: () => intent.blur(),
  };
  const aria = getTooltipTriggerAttributes(options, {
    id,
    open,
    text: typeof content === "string" ? content : undefined,
    describedBy: own["aria-describedby"],
  });

  return (
    <>
      {/* The ARIA attributes already include the element's own, so they win. */}
      <Slot {...handlers} ref={triggerRef} overrides={aria as Record<string, unknown>}>
        {children}
      </Slot>
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={tooltipRef}
            id={id}
            role="tooltip"
            className={cx(getTooltipClassName(options), className)}
            style={style}
            onPointerEnter={(event) => options.interactive && intent.pointerEnter(event.pointerType)}
            onPointerLeave={(event) => intent.pointerLeave(event.pointerType)}
          >
            {content}
            {options.arrow && <span ref={arrowRef} className={FLOATING_ARROW_CLASS} aria-hidden="true" />}
          </div>,
          container ?? document.body,
        )}
    </>
  );
}
