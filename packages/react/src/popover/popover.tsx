import {
  ALERT_CLOSE_ICON_PATH,
  FLOATING_ARROW_CLASS,
  POPOVER_CLOSE_DELAY,
  POPOVER_OPEN_DELAY,
  createHoverIntent,
  cx,
  getInitialFocusTarget,
  getPopoverAttributes,
  getPopoverClassName,
  getPopoverIds,
  getPopoverTriggerAttributes,
  getTabbables,
  handlePopoverTab,
  openLayer,
  resolvePopoverOptions,
  shouldRestoreFocus,
  type FloatingOptions,
  type HoverIntent,
  type PopoverIds,
  type PopoverOptions,
  type PopoverTriggerMode,
} from "@nexa-ui/core";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Button, type ButtonProps } from "../button/button";
import { isFocusVisible, labelByTrigger, repairFocus } from "../utils/dom";
import { FreshContext } from "../utils/fresh-context";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { Slot } from "../utils/slot";
import { useControllableState } from "../utils/use-controllable-state";
import { useFloating } from "../utils/use-floating";
import { useLatest } from "../utils/use-latest";
import { useRegistry } from "../utils/use-registry";

interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  ids: PopoverIds;
  triggerMode: PopoverTriggerMode;
  intent: HoverIntent;
  triggerRef: RefObject<HTMLElement | null>;
  anchorRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  hasTitle: boolean;
  hasDescription: boolean;
  registerTitle: () => () => void;
  registerDescription: () => () => void;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopoverContext(component: string): PopoverContextValue {
  const ctx = useContext(PopoverContext);
  if (!ctx) throw new Error(`<${component}> must be used inside <Popover>.`);
  return ctx;
}

export interface PopoverProps {
  /** Controlled open state. */
  open?: boolean;
  /** Starting state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** "hover" also opens on hover and keyboard focus, for preview cards. */
  triggerMode?: PopoverTriggerMode;
  /** Wait before opening on hover, in ms. */
  openDelay?: number;
  /** Wait before closing after the pointer left, in ms. */
  closeDelay?: number;
  children?: ReactNode;
}

/**
 * Root of a popover. Holds the open state and shares it with the parts:
 *
 *   <Popover>
 *     <PopoverTrigger>Filters</PopoverTrigger>
 *     <PopoverContent placement="bottom-start">
 *       <PopoverTitle>Filters</PopoverTitle>
 *       <PopoverDescription>Narrow down the list.</PopoverDescription>
 *       <PopoverBody>…</PopoverBody>
 *       <PopoverClose>Done</PopoverClose>
 *     </PopoverContent>
 *   </Popover>
 */
export function Popover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  triggerMode = "click",
  openDelay = POPOVER_OPEN_DELAY,
  closeDelay = POPOVER_CLOSE_DELAY,
  children,
}: PopoverProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const baseId = useId();
  const triggerRef = useRef<HTMLElement>(null);
  const anchorRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [hasTitle, registerTitle] = useRegistry();
  const [hasDescription, registerDescription] = useRegistry();

  const latest = useLatest({ open, setOpen, openDelay, closeDelay });
  const [intent] = useState(() =>
    createHoverIntent({
      getOptions: () => latest.current,
      isOpen: () => latest.current.open,
      setOpen: (next) => latest.current.setOpen(next),
    }),
  );
  useEffect(() => () => intent.destroy(), [intent]);

  const value = useMemo<PopoverContextValue>(
    () => ({
      open,
      setOpen,
      ids: getPopoverIds(baseId),
      triggerMode,
      intent,
      triggerRef,
      anchorRef,
      panelRef,
      hasTitle,
      hasDescription,
      registerTitle,
      registerDescription,
    }),
    [
      open,
      setOpen,
      baseId,
      triggerMode,
      intent,
      hasTitle,
      hasDescription,
      registerTitle,
      registerDescription,
    ],
  );
  return <PopoverContext.Provider value={value}>{children}</PopoverContext.Provider>;
}

export interface PopoverTriggerProps extends ButtonProps {
  /** Use the child element as the trigger instead of rendering a Button. */
  asChild?: boolean;
}

/** A Button that opens the popover. Accepts every Button prop; `asChild` uses your own element. */
export function PopoverTrigger({ asChild = false, children, ref, ...props }: PopoverTriggerProps) {
  const { open, setOpen, ids, triggerMode, intent, triggerRef, panelRef } =
    usePopoverContext("PopoverTrigger");
  const hover = triggerMode === "hover";

  const focusPanel = () => {
    const panel = panelRef.current;
    const first = panel && getTabbables(panel)[0];
    first?.focus();
    return !!first;
  };
  const behaviour = {
    onClick: (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (!hover) setOpen(!open);
      else if (!open) setOpen(true);
    },
    ...(hover && {
      onPointerEnter: (event: PointerEvent) => intent.pointerEnter(event.pointerType),
      onPointerLeave: (event: PointerEvent) => intent.pointerLeave(event.pointerType),
      onFocus: (event: FocusEvent) => isFocusVisible(event.currentTarget) && intent.focus(),
      onBlur: (event: FocusEvent) => {
        if (!panelRef.current?.contains(event.relatedTarget)) intent.blur();
      },
      // The panel is at the end of the page, so Tab needs help to get into it.
      onKeyDown: (event: ReactKeyboardEvent) => {
        if (event.key === "Tab" && !event.shiftKey && open && focusPanel()) event.preventDefault();
      },
    }),
  };
  const attributes = { id: ids.trigger, ...getPopoverTriggerAttributes(open, ids) };

  return (
    <Slot {...attributes} {...behaviour} ref={triggerRef}>
      {asChild ? (
        <Slot {...props} ref={ref as Ref<HTMLElement>}>
          {children as ReactElement}
        </Slot>
      ) : (
        <Button {...props} ref={ref}>
          {children}
        </Button>
      )}
    </Slot>
  );
}

/** Position the popover next to this element instead of the trigger. */
export function PopoverAnchor({
  ref,
  ...props
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const { anchorRef } = usePopoverContext("PopoverAnchor");
  const mergedRef = useMemo(
    () => mergeRefs<HTMLDivElement>(ref, anchorRef as Ref<HTMLDivElement>),
    [ref, anchorRef],
  );
  return <div {...props} ref={mergedRef} />;
}

export interface PopoverContentProps
  extends PopoverOptions, FloatingOptions, Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  /** Accessible name of the × button. */
  closeLabel?: string;
  /** Move focus into the popover on open. Default: true, except in hover mode. */
  autoFocus?: boolean;
  /** Element to focus on open. Default: `[data-autofocus]`, else the first focusable element, else the panel. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** Element to focus on close. Default: the trigger. */
  finalFocus?: RefObject<HTMLElement | null>;
  /** Elements outside the popover that may be pressed without closing it, such as the field it belongs to. */
  insideRefs?: ReadonlyArray<RefObject<HTMLElement | null>>;
  /** Where to render. Default: document.body. */
  container?: HTMLElement | null;
}

/** The panel, rendered into document.body while open. */
export function PopoverContent({ container, ...props }: PopoverContentProps) {
  const { open } = usePopoverContext("PopoverContent");
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <FreshContext>
      <PopoverPanel {...props} />
    </FreshContext>,
    container ?? document.body,
  );
}

/** Lives only while the popover is open, so mount = open and unmount = close. */
function PopoverPanel({
  size,
  arrow,
  modal,
  matchTriggerWidth,
  closeOnEscape,
  closeOnOutsidePress,
  showCloseButton,
  placement,
  offset,
  crossOffset,
  flip,
  shift,
  collisionPadding,
  strategy,
  closeLabel = "Close",
  autoFocus,
  initialFocus,
  finalFocus,
  insideRefs,
  className,
  children,
  ...rest
}: Omit<PopoverContentProps, "container">) {
  const ctx = usePopoverContext("PopoverContent");
  const { triggerRef, anchorRef, panelRef, intent, triggerMode } = ctx;
  const hover = triggerMode === "hover";
  const options = resolvePopoverOptions({
    size,
    arrow,
    modal,
    matchTriggerWidth,
    closeOnEscape,
    closeOnOutsidePress,
    showCloseButton,
  });
  const arrowRef = useRef<HTMLSpanElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // The listeners below are added once; they read the latest props through this ref.
  const latest = useLatest({
    options,
    autoFocus,
    initialFocus,
    finalFocus,
    insideRefs,
    close: () => ctx.setOpen(false),
  });

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const getTrigger = () => triggerRef.current ?? previouslyFocused;
    const getFinalFocus = () => latest.current.finalFocus?.current ?? getTrigger();
    labelByTrigger(panel, triggerRef.current);
    const close = () => {
      intent.close();
      latest.current.close();
    };
    const closeLayer = openLayer(document, {
      id: ctx.ids.content,
      element: panel,
      getInsideElements: () => [
        triggerRef.current,
        ...(latest.current.insideRefs ?? []).map((inside) => inside.current),
      ],
      onEscape: () => latest.current.options.closeOnEscape && close(),
      onOutsidePress: () => latest.current.options.closeOnOutsidePress && close(),
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      handlePopoverTab(event, {
        doc: document,
        panel,
        trigger: getTrigger(),
        modal: latest.current.options.modal,
        close,
      });
    };
    panel.addEventListener("keydown", onKeyDown);

    if (latest.current.autoFocus ?? !hover) {
      getInitialFocusTarget({
        explicit: latest.current.initialFocus?.current,
        autofocus: panel.querySelector<HTMLElement>("[data-autofocus],[autofocus]"),
        tabbables: getTabbables(panel),
        avoid: closeRef.current,
        fallback: panel,
      }).focus({ preventScroll: true });
    }

    return () => {
      closeLayer();
      panel.removeEventListener("keydown", onKeyDown);
      if (hover) {
        // A preview card never took focus, so give it back only if it was moved inside.
        if (panel.contains(document.activeElement))
          intent.withoutFocus(() => getFinalFocus()?.focus({ preventScroll: true }));
        return;
      }
      if (!shouldRestoreFocus(document, panel)) return;
      const target = getFinalFocus();
      if (panel.contains(document.activeElement)) target?.focus({ preventScroll: true });
      repairFocus(target);
    };
  }, [ctx.ids.content, panelRef, triggerRef, intent, hover, latest]);

  useFloating({
    getReference: useCallback(() => anchorRef.current ?? triggerRef.current, [anchorRef, triggerRef]),
    floatingRef: panelRef,
    arrowRef,
    revision: options.arrow,
    placement,
    offset,
    crossOffset,
    flip,
    shift,
    collisionPadding,
    strategy,
  });

  const attributes = getPopoverAttributes(options, ctx.ids, {
    title: ctx.hasTitle,
    description: ctx.hasDescription,
  });

  return (
    <div
      {...attributes}
      {...rest}
      ref={panelRef}
      className={cx(getPopoverClassName(options), className)}
      onPointerEnter={(event) => {
        rest.onPointerEnter?.(event);
        if (hover) intent.pointerEnter(event.pointerType);
      }}
      onPointerLeave={(event) => {
        rest.onPointerLeave?.(event);
        if (hover && !panelRef.current?.contains(document.activeElement))
          intent.pointerLeave(event.pointerType);
      }}
    >
      {options.showCloseButton && (
        <button
          ref={closeRef}
          type="button"
          className="nexa-popover__close"
          aria-label={closeLabel}
          onClick={() => ctx.setOpen(false)}
        >
          <PathIcon d={ALERT_CLOSE_ICON_PATH} />
        </button>
      )}
      {children}
      {options.arrow && <span ref={arrowRef} className={FLOATING_ARROW_CLASS} aria-hidden="true" />}
    </div>
  );
}

/** The popover's heading; names it (aria-labelledby). */
export function PopoverTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  const { ids, registerTitle } = usePopoverContext("PopoverTitle");
  useLayoutEffect(registerTitle, [registerTitle]);
  return <h2 {...props} id={ids.title} className={cx("nexa-popover__title", className)} />;
}

/** Supporting text; describes the popover (aria-describedby). */
export function PopoverDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  const { ids, registerDescription } = usePopoverContext("PopoverDescription");
  useLayoutEffect(registerDescription, [registerDescription]);
  return <p {...props} id={ids.description} className={cx("nexa-popover__description", className)} />;
}

/** The main content; scrolls when there is not enough room on screen. */
export function PopoverBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cx("nexa-popover__body", className)} />;
}

export type PopoverCloseProps = ButtonProps;

/** A Button that closes the popover. */
export function PopoverClose({ onClick, variant = "secondary", size = "sm", ...props }: PopoverCloseProps) {
  const { setOpen } = usePopoverContext("PopoverClose");
  return (
    <Button
      {...props}
      variant={variant}
      size={size}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(false);
      }}
    />
  );
}

/** The surrounding popover's state, for closing it from your own code. */
export function usePopover() {
  const { open, setOpen } = usePopoverContext("usePopover");
  return { open, close: () => setOpen(false) };
}
