import {
  FOCUSABLE_SELECTOR,
  cx,
  dialogStack,
  filterTabbable,
  getDialogAttributes,
  getDialogClassName,
  getDialogIds,
  getDialogOverlayClassName,
  getDialogTriggerAttributes,
  getFocusTrapTarget,
  getInitialFocusTarget,
  isLayerDismissPress,
  isLayerExempt,
  lockScroll,
  shouldCloseOnBackdrop,
  shouldCloseOnEscape,
  type DialogIds,
  type DialogOptions,
} from "@nexa-ui/core";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Button, type ButtonProps } from "../button/button";
import { FreshContext } from "../utils/fresh-context";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";
import { useRegistry } from "../utils/use-registry";

interface DialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Closes this dialog and every dialog it is nested in. */
  closeAll: () => void;
  ids: DialogIds;
  hasTitle: boolean;
  hasDescription: boolean;
  registerTitle: () => () => void;
  registerDescription: () => () => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

/** Internal: also used by the Drawer. */
export function useDialogContext(component: string): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error(`<${component}> must be used inside <Dialog>.`);
  return ctx;
}

export interface DialogProps {
  /** Controlled open state. */
  open?: boolean;
  /** Starting state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the dialog wants to open or close (trigger, ×, Escape, backdrop, DialogClose). */
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/**
 * Root of a dialog. Holds the open state and shares it with the parts:
 *
 *   <Dialog>
 *     <DialogTrigger>Edit profile</DialogTrigger>
 *     <DialogContent>
 *       <DialogTitle>Edit profile</DialogTitle>
 *       <DialogDescription>Changes are saved when you click Save.</DialogDescription>
 *       <DialogBody>…</DialogBody>
 *       <DialogFooter><DialogClose>Cancel</DialogClose></DialogFooter>
 *     </DialogContent>
 *   </Dialog>
 */
export function Dialog({ open: openProp, defaultOpen = false, onOpenChange, children }: DialogProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const baseId = useId();
  // The dialog this one is nested in, if any (context passes through portals).
  const parent = useContext(DialogContext);
  const parentCloseAll = parent?.closeAll;
  const closeAll = useCallback(() => {
    setOpen(false);
    parentCloseAll?.();
  }, [setOpen, parentCloseAll]);
  const [hasTitle, registerTitle] = useRegistry();
  const [hasDescription, registerDescription] = useRegistry();

  const value = useMemo<DialogContextValue>(
    () => ({
      open,
      setOpen,
      closeAll,
      ids: getDialogIds(baseId),
      hasTitle,
      hasDescription,
      registerTitle,
      registerDescription,
    }),
    [open, setOpen, closeAll, baseId, hasTitle, hasDescription, registerTitle, registerDescription],
  );
  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>;
}

export type DialogTriggerProps = ButtonProps;

/** A Button that opens the dialog. Accepts every Button prop. */
export function DialogTrigger({ onClick, ...props }: DialogTriggerProps) {
  const { open, setOpen, ids } = useDialogContext("DialogTrigger");
  return (
    <Button
      {...getDialogTriggerAttributes(open, ids)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(!open);
      }}
    />
  );
}

export interface DialogContentProps extends DialogOptions, Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  /** Shows the × button in the corner. */
  showCloseButton?: boolean;
  /** Accessible name of the × button. */
  closeLabel?: string;
  /** Element to focus on open. Default: `[data-autofocus]`, else the first focusable element, else the panel. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** Element to focus on close. Default: whatever had focus before opening (usually the trigger). */
  finalFocus?: RefObject<HTMLElement | null>;
  /** Called on Escape before closing; call `event.preventDefault()` to keep the dialog open. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Where to render. Default: document.body. */
  container?: HTMLElement | null;
  /** Class for the overlay element. */
  overlayClassName?: string;
}

/** The dialog itself: rendered into document.body while open. */
export function DialogContent({ container, ...props }: DialogContentProps) {
  const { open } = useDialogContext("DialogContent");
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <FreshContext>
      <DialogPanel {...props} />
    </FreshContext>,
    container ?? document.body,
  );
}

/**
 * Gives focus back after a dialog closes. Normally that happens at once. When
 * several nested dialogs close together (closeAll), an inner dialog may focus
 * its trigger inside an outer dialog that is being removed in the same update,
 * which leaves focus on <body>. A second try after the update (a microtask)
 * repairs that: whichever dialog still has a connected target takes focus.
 */
function restoreFocus(target: HTMLElement | null | undefined): void {
  if (target?.isConnected) target.focus();
  queueMicrotask(() => {
    const active = document.activeElement;
    const lost = !active || active === document.body || !active.isConnected;
    if (lost && target?.isConnected) target.focus();
  });
}

/** Width of the page scrollbar, so locking scroll does not shift the layout. */
function getScrollbarWidth(): number {
  const { clientWidth } = document.documentElement;
  // jsdom (tests) has no layout and reports 0.
  return clientWidth > 0 ? Math.max(0, window.innerWidth - clientWidth) : 0;
}

/** What the Drawer changes about the panel. Internal, not part of the public API. */
export interface DialogPanelInternals {
  overlayClass?: string;
  panelClass?: string;
  panelRef?: Ref<HTMLDivElement>;
  /** Rendered first inside the panel, e.g. a grab handle. */
  before?: ReactNode;
  /** The dialog has closed (no focus trap, no scroll lock) but stays visible for its exit animation. */
  closing?: boolean;
}

/** Lives only while the dialog is open, so mount = open and unmount = close. */
export function DialogPanel({
  size,
  placement,
  scrollBehavior,
  role,
  modal,
  closeOnEscape,
  closeOnBackdropClick,
  showCloseButton = true,
  closeLabel = "Close",
  initialFocus,
  finalFocus,
  onEscapeKeyDown,
  overlayClassName,
  className,
  children,
  overlayClass,
  panelClass,
  panelRef: outerPanelRef,
  before,
  closing = false,
  ...rest
}: Omit<DialogContentProps, "container"> & DialogPanelInternals) {
  const ctx = useDialogContext("DialogContent");
  const options: DialogOptions = {
    size,
    placement,
    scrollBehavior,
    role,
    modal,
    closeOnEscape,
    closeOnBackdropClick,
  };
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const mergedPanelRef = useMemo(() => mergeRefs(panelRef, outerPanelRef), [outerPanelRef]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pointerDownTarget = useRef<EventTarget | null>(null);
  const returnFocusTo = useRef<HTMLElement | null>(null);

  // The document listeners below are added once; they read the latest props through this ref.
  const latest = useRef({
    options,
    close: () => ctx.setOpen(false),
    onEscapeKeyDown,
    initialFocus,
    finalFocus,
  });
  useLayoutEffect(() => {
    latest.current = { options, close: () => ctx.setOpen(false), onEscapeKeyDown, initialFocus, finalFocus };
  });

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (closing) {
      // React puts focus back where it was before an update when that element still exists (here: in
      // the closing panel), which undoes the restoreFocus below. So do it once more after the update.
      restoreFocus(returnFocusTo.current);
      return;
    }
    const id = ctx.ids.content;
    const { options: opts } = latest.current;
    const modalDialog = opts.modal !== false;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const tabbables = () =>
      filterTabbable(Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)));

    dialogStack.push(id, overlayRef.current);
    const unlock = modalDialog ? lockScroll(document.body, getScrollbarWidth()) : undefined;

    getInitialFocusTarget<HTMLElement>({
      explicit: latest.current.initialFocus?.current,
      autofocus: panel.querySelector<HTMLElement>("[data-autofocus],[autofocus]"),
      tabbables: tabbables(),
      avoid: closeRef.current,
      fallback: panel,
    }).focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !dialogStack.isTopmost(id)) return;
      if (shouldCloseOnEscape(event.key, latest.current.options, true)) {
        latest.current.onEscapeKeyDown?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        latest.current.close();
      } else if (event.key === "Tab" && modalDialog) {
        const target = getFocusTrapTarget(tabbables(), document.activeElement, event.shiftKey, panel);
        if (target) {
          event.preventDefault();
          target.focus();
        }
      }
    };
    // Safety net: if focus lands outside the top modal (e.g. a click on the page), bring it back.
    const onFocusIn = (event: FocusEvent) => {
      if (!modalDialog || !dialogStack.isTopmost(id) || isLayerExempt(event.target)) return;
      if (event.target instanceof Node && !panel.contains(event.target)) (tabbables()[0] ?? panel).focus();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      dialogStack.remove(id);
      unlock?.();
      const restoreTo = latest.current.finalFocus?.current ?? previouslyFocused;
      returnFocusTo.current = restoreTo;
      restoreFocus(restoreTo);
    };
  }, [ctx.ids.content, closing]);

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (shouldCloseOnBackdrop(options, overlayRef.current, pointerDownTarget.current, event.target)) {
      ctx.setOpen(false);
    }
  };

  return (
    <div
      ref={overlayRef}
      className={cx(overlayClass ?? getDialogOverlayClassName(options), overlayClassName)}
      inert={closing}
      onPointerDown={(event) => {
        // A press that just closed a menu or popover above this dialog must not close the dialog too.
        pointerDownTarget.current = isLayerDismissPress(event.nativeEvent) ? null : event.target;
      }}
      onClick={handleOverlayClick}
    >
      <div
        {...rest}
        {...getDialogAttributes(options, ctx.ids, { title: ctx.hasTitle, description: ctx.hasDescription })}
        ref={mergedPanelRef}
        className={cx(panelClass ?? getDialogClassName(options), className)}
      >
        {before}
        {showCloseButton && (
          <button
            ref={closeRef}
            type="button"
            className="nexa-dialog__close"
            aria-label={closeLabel}
            onClick={() => ctx.setOpen(false)}
          >
            <span aria-hidden="true">×</span>
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

/** The dialog's heading; names the dialog (aria-labelledby). */
export function DialogTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  const { ids, registerTitle } = useDialogContext("DialogTitle");
  useLayoutEffect(registerTitle, [registerTitle]);
  return <h2 {...props} id={ids.title} className={cx("nexa-dialog__title", className)} />;
}

/** Supporting text; describes the dialog (aria-describedby). */
export function DialogDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  const { ids, registerDescription } = useDialogContext("DialogDescription");
  useLayoutEffect(registerDescription, [registerDescription]);
  return <p {...props} id={ids.description} className={cx("nexa-dialog__description", className)} />;
}

/** The main content; scrolls when the dialog is taller than the screen. */
export function DialogBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cx("nexa-dialog__body", className)} />;
}

/** Row of actions at the bottom. */
export function DialogFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cx("nexa-dialog__footer", className)} />;
}

export interface DialogCloseProps extends ButtonProps {
  /**
   * Also close every dialog this one is nested in, e.g. the "Discard" button of
   * a "Discard changes?" confirmation that should close the editor behind it too.
   * Default: only this dialog closes.
   */
  closeAll?: boolean;
}

/** A Button that closes the dialog (Cancel, Done…). Defaults to the secondary variant. */
export function DialogClose({
  onClick,
  variant = "secondary",
  closeAll = false,
  ...props
}: DialogCloseProps) {
  const ctx = useDialogContext("DialogClose");
  return (
    <Button
      {...props}
      variant={variant}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (closeAll) ctx.closeAll();
        else ctx.setOpen(false);
      }}
    />
  );
}

/**
 * The surrounding dialog's state and actions, for closing it from your own
 * code, e.g. after a form inside it was saved:
 *
 *   const dialog = useDialog();
 *   await save();
 *   dialog.closeAll();
 */
export function useDialog() {
  const { open, setOpen, closeAll } = useDialogContext("useDialog");
  return { open, close: () => setOpen(false), closeAll };
}
