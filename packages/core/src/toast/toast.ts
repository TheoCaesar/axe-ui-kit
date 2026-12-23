import type { AlertStatus } from "../alert/alert";
import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { LAYER_EXEMPT_ATTRIBUTE } from "../utils/layer";
import type { SwipeDirection } from "../utils/swipe";
import { delay } from "../utils/timer";

/**
 * Headless Toast: short messages that appear in a corner and leave by
 * themselves (Chakra's and Sonner's toast, Material's snackbar).
 *
 * A toast is shown from code, not from a template, so the state lives in a
 * small store, the "toaster". Code calls `toaster.success("Saved")`; one
 * component near the app's root subscribes to the store and draws the list.
 *
 *   section.nexa-toaster                        labelled "Notifications", a polite live region
 *     ol.nexa-toaster__list--bottom-end         one per used placement
 *       li.nexa-toast                           data-state="open" | "closing"
 *         span.nexa-toast__icon
 *         div.nexa-toast__content               title and description; role="alert" for errors
 *         button.nexa-toast__action             optional, e.g. "Undo"
 *         button.nexa-toast__close              ×
 *         span.nexa-toast__progress             optional bar with the time left
 *
 * Timers stop while the pointer or focus is on the toasts and while the
 * browser tab is hidden, so nobody misses a message (WCAG 2.2.1).
 */

export const TOAST_PLACEMENTS = [
  "top-start",
  "top-center",
  "top-end",
  "bottom-start",
  "bottom-center",
  "bottom-end",
] as const;
export const TOAST_VARIANTS = ["surface", "subtle", "solid"] as const;

export type ToastPlacement = (typeof TOAST_PLACEMENTS)[number];
/** "surface" is a neutral card with a coloured icon; the others colour the whole toast. */
export type ToastVariant = (typeof TOAST_VARIANTS)[number];
export type ToastStatus = AlertStatus | "loading";

export interface ToastAction {
  label: string;
  onClick: () => void;
  /** Leave the toast open after the click. */
  keepOpen?: boolean;
  /** What the action does, for people who can't reach it in time ("Undo with Ctrl+Z"). */
  altText?: string;
}

/** `C` is what the framework can render: ReactNode, or string | TemplateRef. */
export interface ToastOptions<C = string> {
  /** Reuse an id to replace a toast that is already on screen. */
  id?: string;
  title?: C;
  description?: C;
  status?: ToastStatus;
  variant?: ToastVariant;
  placement?: ToastPlacement;
  /** Time on screen in ms. `Infinity` keeps it until it is dismissed. */
  duration?: number;
  /** Shows the × button. */
  closable?: boolean;
  action?: ToastAction;
  /** A custom icon, or false for none. */
  icon?: C | false;
  /** A bar that shows the time left. */
  showProgress?: boolean;
  /** Called once when the toast leaves, and why. */
  onDismiss?: (reason: ToastDismissReason) => void;
}

export type ToastDismissReason = "timeout" | "close" | "action" | "swipe" | "code";

export interface ToastData<C = string> extends ToastOptions<C> {
  id: string;
  status: ToastStatus;
  variant: ToastVariant;
  placement: ToastPlacement;
  duration: number;
  closable: boolean;
  /** "closing" while the exit animation plays. */
  state: "open" | "closing";
  /** Changes with every update, which restarts the progress bar. */
  revision: number;
}

export interface ToasterOptions {
  placement?: ToastPlacement;
  variant?: ToastVariant;
  duration?: number;
  /** Most toasts on screen per placement; the rest wait their turn. */
  max?: number;
  closable?: boolean;
  showProgress?: boolean;
}

export const TOASTER_DEFAULTS: Required<ToasterOptions> = {
  placement: "bottom-end",
  variant: "surface",
  duration: 5000,
  max: 4,
  closable: true,
  showProgress: false,
};

/** Length of the exit animation in ms; matches toast.css. */
export const TOAST_EXIT_DURATION = 200;
/** Moves focus to the toasts. */
export const TOASTER_HOTKEY = "F8";

/** Either static options or a function of the promise's result. */
type PromiseMessage<C, T> = C | ToastOptions<C> | ((value: T) => C | ToastOptions<C>);

export interface ToastPromiseMessages<C, T> {
  loading: C | ToastOptions<C>;
  success: PromiseMessage<C, T>;
  error: PromiseMessage<C, unknown>;
}

export interface Toaster<C = string> {
  /** Shows a toast and returns its id. */
  show(options: ToastOptions<C>): string;
  info(title: C, options?: ToastOptions<C>): string;
  success(title: C, options?: ToastOptions<C>): string;
  warning(title: C, options?: ToastOptions<C>): string;
  error(title: C, options?: ToastOptions<C>): string;
  /** Stays until it is updated or dismissed. */
  loading(title: C, options?: ToastOptions<C>): string;
  /** Loading, then success or error when the promise settles. Returns the same promise. */
  promise<T>(
    promise: Promise<T>,
    messages: ToastPromiseMessages<C, T>,
    options?: ToastOptions<C>,
  ): Promise<T>;
  /** Changes a toast on screen (or waiting) and restarts its time. */
  update(id: string, options: ToastOptions<C>): void;
  dismiss(id: string, reason?: ToastDismissReason): void;
  dismissAll(): void;
  /** Stops and continues all timers. Pauses for different reasons add up. */
  pause(reason: string): void;
  resume(reason: string): void;
  /** Changes the defaults for toasts shown from now on. */
  configure(options: ToasterOptions): void;
  /** The toasts to draw, oldest first. The array only changes when something changed. */
  getToasts(): ReadonlyArray<ToastData<C>>;
  isPaused(): boolean;
  subscribe(listener: () => void): () => void;
}

interface Timer {
  cancel: (() => void) | null;
  remaining: number;
  startedAt: number;
}

export function createToaster<C = string>(initial: ToasterOptions = {}): Toaster<C> {
  let config = mergeDefined(TOASTER_DEFAULTS, initial);
  let toasts: ReadonlyArray<ToastData<C>> = [];
  let queue: ToastData<C>[] = [];
  let counter = 0;
  const timers = new Map<string, Timer>();
  const pauses = new Set<string>();
  const listeners = new Set<() => void>();

  const emit = () => listeners.forEach((listener) => listener());
  const find = (id: string) => toasts.find((t) => t.id === id) ?? queue.find((t) => t.id === id);

  const runTimer = (id: string) => {
    const timer = timers.get(id);
    if (!timer || timer.cancel || pauses.size > 0) return;
    timer.startedAt = Date.now();
    timer.cancel = delay(() => dismiss(id, "timeout"), timer.remaining);
  };
  const clearTimer = (id: string) => {
    timers.get(id)?.cancel?.();
    timers.delete(id);
  };
  const startTimer = (toast: ToastData<C>) => {
    clearTimer(toast.id);
    if (!Number.isFinite(toast.duration)) return;
    timers.set(toast.id, { cancel: null, remaining: toast.duration, startedAt: 0 });
    runTimer(toast.id);
  };

  const hasRoom = (placement: ToastPlacement) =>
    toasts.filter((t) => t.placement === placement && t.state === "open").length < config.max;

  const fillFromQueue = () => {
    const waiting: ToastData<C>[] = [];
    for (const toast of queue) {
      if (hasRoom(toast.placement)) {
        toasts = [...toasts, toast];
        startTimer(toast);
      } else {
        waiting.push(toast);
      }
    }
    queue = waiting;
  };

  const show = (options: ToastOptions<C>): string => {
    const id = options.id ?? `nexa-toast-${++counter}`;
    if (find(id)?.state === "open") {
      update(id, options);
      return id;
    }
    // Same id as a toast that is just leaving: replace it.
    toasts = toasts.filter((t) => t.id !== id);
    const status = options.status ?? "info";
    const toast = mergeDefined<ToastData<C>>(
      {
        id,
        status,
        variant: config.variant,
        placement: config.placement,
        duration: status === "loading" ? Infinity : config.duration,
        closable: config.closable,
        showProgress: config.showProgress,
        state: "open",
        revision: 0,
      },
      { ...options, id },
    );
    queue.push(toast);
    fillFromQueue();
    emit();
    return id;
  };

  const update = (id: string, options: ToastOptions<C>) => {
    const old = find(id);
    if (!old || old.state === "closing") return;
    const next = mergeDefined<ToastData<C>>(old, { ...options, id });
    // A loading toast that got its result goes back to a normal duration.
    if (old.status === "loading" && next.status !== "loading" && options.duration === undefined) {
      next.duration = config.duration;
    }
    next.revision = old.revision + 1;
    if (toasts.includes(old)) {
      toasts = toasts.map((t) => (t === old ? next : t));
      startTimer(next);
    } else {
      queue = queue.map((t) => (t === old ? next : t));
    }
    emit();
  };

  const dismiss = (id: string, reason: ToastDismissReason = "code") => {
    const toast = find(id);
    if (!toast || toast.state === "closing") return;
    clearTimer(id);
    if (queue.includes(toast)) {
      queue = queue.filter((t) => t !== toast);
    } else {
      const closing: ToastData<C> = { ...toast, state: "closing" };
      toasts = toasts.map((t) => (t === toast ? closing : t));
      delay(() => {
        if (!toasts.includes(closing)) return;
        toasts = toasts.filter((t) => t !== closing);
        fillFromQueue();
        emit();
      }, TOAST_EXIT_DURATION);
    }
    emit();
    toast.onDismiss?.(reason);
  };

  const withStatus = (status: ToastStatus) => (title: C, options?: ToastOptions<C>) =>
    show({ ...options, title, status });

  /** Strings and other content become the title; plain option objects are used as they are. */
  const toOptions = (message: C | ToastOptions<C>): ToastOptions<C> =>
    isToastOptions<C>(message) ? message : { title: message };

  return {
    show,
    update,
    dismiss,
    info: withStatus("info"),
    success: withStatus("success"),
    warning: withStatus("warning"),
    error: withStatus("danger"),
    loading: withStatus("loading"),
    promise(promise, messages, options) {
      const id = show({ ...options, ...toOptions(messages.loading), status: "loading" });
      const settle = <T>(status: ToastStatus, message: PromiseMessage<C, T>, value: T) => {
        const content =
          typeof message === "function"
            ? (message as (value: T) => C | ToastOptions<C>)(value)
            : (message as C | ToastOptions<C>);
        const next = { ...toOptions(content), status };
        // Dismissed while loading? The result is still worth telling.
        if (find(id)?.state === "open") update(id, next);
        else show({ ...options, ...next, id });
      };
      promise.then(
        (value) => settle("success", messages.success, value),
        (error: unknown) => settle("danger", messages.error, error),
      );
      return promise;
    },
    dismissAll() {
      queue = [];
      for (const toast of toasts) dismiss(toast.id);
    },
    pause(reason) {
      const wasRunning = pauses.size === 0;
      pauses.add(reason);
      if (!wasRunning) return;
      for (const timer of timers.values()) {
        if (!timer.cancel) continue;
        timer.cancel();
        timer.cancel = null;
        timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt));
      }
      emit();
    },
    resume(reason) {
      if (!pauses.delete(reason) || pauses.size > 0) return;
      for (const id of timers.keys()) runTimer(id);
      emit();
    },
    configure(options) {
      config = mergeDefined(config, options);
    },
    getToasts: () => toasts,
    isPaused: () => pauses.size > 0,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Copies the defined values of `changes` over `base`. */
function mergeDefined<T extends object>(base: T, changes: Partial<T>): T {
  const defined = Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined));
  return { ...base, ...defined } as T;
}

/**
 * Tells toast options from content. Content can be an object too (a React
 * element, a TemplateRef), so this looks for a title or description key.
 */
function isToastOptions<C>(value: unknown): value is ToastOptions<C> {
  if (typeof value !== "object" || value === null || "$$typeof" in value) return false;
  return "title" in value || "description" in value;
}

/** Groups toasts by placement, in the order the lists should be drawn. */
export function groupToastsByPlacement<C>(
  toasts: ReadonlyArray<ToastData<C>>,
): Array<{ placement: ToastPlacement; toasts: ToastData<C>[] }> {
  return TOAST_PLACEMENTS.map((placement) => ({
    placement,
    toasts: toasts.filter((t) => t.placement === placement),
  })).filter((group) => group.toasts.length > 0);
}

export const TOASTER_CLASS = "nexa-toaster";
export const TOAST_CLASS = "nexa-toast";

export function getToasterListClassName(placement: ToastPlacement): string {
  return cx(`${TOASTER_CLASS}__list`, `${TOASTER_CLASS}__list--${placement}`);
}

export function getToastClassName(toast: Pick<ToastData, "status" | "variant">): string {
  return cx(TOAST_CLASS, `${TOAST_CLASS}--${toast.status}`, `${TOAST_CLASS}--${toast.variant}`);
}

/**
 * The toaster is a polite live region: screen readers wait for a pause. Errors
 * and warnings get role="alert" on top, which interrupts.
 */
export function getToastRole(status: ToastStatus): "alert" | undefined {
  return status === "danger" || status === "warning" ? "alert" : undefined;
}

/** Attributes for the region. It is always in the page, because live regions only announce *changes*. */
export function getToasterAttributes(label = "Notifications") {
  return {
    "aria-label": `${label} (${TOASTER_HOTKEY})`,
    "aria-live": "polite" as const,
    "aria-relevant": "additions text" as const,
    "aria-atomic": "false" as const,
    tabIndex: -1 as const,
    [LAYER_EXEMPT_ATTRIBUTE]: "",
  };
}

/** Toasts are swiped towards the nearest side of the screen. */
export function getToastSwipeDirection(placement: ToastPlacement, dir: string = "ltr"): SwipeDirection {
  if (placement === "top-center") return "up";
  if (placement === "bottom-center") return "down";
  return placement.endsWith("-start") === (dir !== "rtl") ? "left" : "right";
}

/** The parts of the region's HTMLElement used here. */
export interface ToasterElement extends EventSource {
  contains(node: never): boolean;
  matches(selector: string): boolean;
  focus(): void;
}

export interface ToasterDocument extends EventSource {
  readonly activeElement: unknown;
  readonly hidden: boolean;
}

export interface AttachedToaster {
  /** Call after the drawn toasts changed. */
  sync(): void;
  /** Call before a toast is closed with its own button, so keyboard focus is not lost. */
  keepFocus(): void;
  destroy(): void;
}

/**
 * Behaviour of the region: hovering, focusing or leaving the browser tab
 * pauses the timers, and the hotkey moves focus to the toasts.
 */
export function attachToaster(
  region: ToasterElement,
  doc: ToasterDocument,
  toaster: Pick<Toaster, "pause" | "resume"> & { getToasts(): ReadonlyArray<{ state: string }> },
): AttachedToaster {
  let returnTo: { focus(): void } | null = null;
  const hasFocus = () => region.contains(doc.activeElement as never);

  const onEnter = () => toaster.pause("hover");
  const onLeave = () => toaster.resume("hover");
  const onFocusIn = (event: { readonly relatedTarget: unknown }) => {
    const from = event.relatedTarget as { focus(): void } | null;
    if (from && !region.contains(from as never)) returnTo = from;
    toaster.pause("focus");
  };
  const onFocusOut = (event: { readonly relatedTarget: unknown }) => {
    if (!event.relatedTarget || !region.contains(event.relatedTarget as never)) toaster.resume("focus");
  };
  const onVisibility = () => (doc.hidden ? toaster.pause("hidden") : toaster.resume("hidden"));
  const onKeyDown = (event: { readonly key: string; preventDefault(): void }) => {
    if (event.key !== TOASTER_HOTKEY || toaster.getToasts().length === 0) return;
    event.preventDefault();
    region.focus();
  };

  region.addEventListener("pointerenter", onEnter);
  region.addEventListener("pointerleave", onLeave);
  region.addEventListener("focusin", onFocusIn);
  region.addEventListener("focusout", onFocusOut);
  doc.addEventListener("visibilitychange", onVisibility);
  doc.addEventListener("keydown", onKeyDown);

  return {
    sync() {
      // Browsers send no "leave" event when the hovered toast itself is removed.
      if (!region.matches(":hover")) toaster.resume("hover");
      if (!hasFocus()) toaster.resume("focus");
    },
    keepFocus() {
      if (!hasFocus()) return;
      const others = toaster.getToasts().filter((t) => t.state === "open").length > 1;
      if (others || !returnTo) region.focus();
      else returnTo.focus();
    },
    destroy() {
      region.removeEventListener("pointerenter", onEnter);
      region.removeEventListener("pointerleave", onLeave);
      region.removeEventListener("focusin", onFocusIn);
      region.removeEventListener("focusout", onFocusOut);
      doc.removeEventListener("visibilitychange", onVisibility);
      doc.removeEventListener("keydown", onKeyDown);
      for (const reason of ["hover", "focus", "hidden"]) toaster.resume(reason);
    },
  };
}

/** Swipes start with touch or pen only (a mouse drag selects text), and not on a button. */
export function canStartToastSwipe(event: { pointerType: string; target: unknown }): boolean {
  const target = event.target as { closest?: (selector: string) => unknown } | null;
  return event.pointerType !== "mouse" && !target?.closest?.("button,a,input");
}
