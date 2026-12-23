import { cx } from "../utils/cx";
import {
  focusAfterTabOut,
  getFocusTrapTarget,
  getTabbables,
  type FocusContainer,
  type FocusDocument,
  type FocusableElement,
} from "../utils/focus";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Popover: a small panel next to its trigger, for content people
 * interact with (a filter form, a profile card). An APG dialog that is not
 * modal by default: the page behind stays usable.
 *
 * Anatomy:
 *
 *   button                          the trigger, aria-expanded, aria-controls
 *   div.nexa-popover                 role="dialog", in <body>, placed by positionFloating
 *     span.nexa-floating-arrow       optional arrow
 *     button.nexa-popover__close     optional ×
 *     h2.nexa-popover__title         → aria-labelledby
 *     p.nexa-popover__description    → aria-describedby
 *     …                             anything
 *
 * Focus moves in on open and back to the trigger on close. Tab past the last
 * element leaves the popover and continues after the trigger; with `modal` it
 * stays inside. Escape and a press outside close it (openLayer).
 */

export const POPOVER_SIZES = ["auto", "sm", "md", "lg"] as const;
export const POPOVER_TRIGGER_MODES = ["click", "hover"] as const;

/** "auto" is as wide as its content; the others are fixed widths. */
export type PopoverSize = (typeof POPOVER_SIZES)[number];
/** "hover" also opens on hover and focus, like a preview card. */
export type PopoverTriggerMode = (typeof POPOVER_TRIGGER_MODES)[number];

export interface PopoverOptions {
  size?: PopoverSize;
  arrow?: boolean;
  /** Keep keyboard focus inside while open. */
  modal?: boolean;
  /** At least as wide as the trigger. */
  matchTriggerWidth?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
  showCloseButton?: boolean;
}

export type ResolvedPopoverOptions = Required<PopoverOptions>;

export const POPOVER_DEFAULTS: ResolvedPopoverOptions = {
  size: "md",
  arrow: false,
  modal: false,
  matchTriggerWidth: false,
  closeOnEscape: true,
  closeOnOutsidePress: true,
  showCloseButton: false,
};

/** Delays for `triggerMode: "hover"`, in ms. */
export const POPOVER_OPEN_DELAY = 300;
export const POPOVER_CLOSE_DELAY = 200;

export const POPOVER_CLASS = "nexa-popover";

export function resolvePopoverOptions(options: PopoverOptions = {}): ResolvedPopoverOptions {
  return resolveOptions(POPOVER_DEFAULTS, options);
}

export function getPopoverClassName(options: PopoverOptions = {}): string {
  const o = resolvePopoverOptions(options);
  return cx(
    POPOVER_CLASS,
    `${POPOVER_CLASS}--${o.size}`,
    o.matchTriggerWidth && `${POPOVER_CLASS}--match-trigger`,
    o.showCloseButton && `${POPOVER_CLASS}--closable`,
  );
}

export interface PopoverIds {
  trigger: string;
  content: string;
  title: string;
  description: string;
}

export function getPopoverIds(baseId: string): PopoverIds {
  return {
    trigger: `${baseId}-trigger`,
    content: `${baseId}-content`,
    title: `${baseId}-title`,
    description: `${baseId}-description`,
  };
}

/** Attributes for the panel. Without a title it is named after its trigger. */
export function getPopoverAttributes(
  options: PopoverOptions,
  ids: PopoverIds,
  parts: { title?: boolean; description?: boolean; trigger?: boolean } = {},
) {
  const o = resolvePopoverOptions(options);
  return {
    id: ids.content,
    role: "dialog" as const,
    tabIndex: -1 as const,
    "aria-modal": o.modal ? ("true" as const) : undefined,
    "aria-labelledby": parts.title ? ids.title : parts.trigger ? ids.trigger : undefined,
    "aria-describedby": parts.description ? ids.description : undefined,
    "data-state": "open" as const,
  };
}

export function getPopoverTriggerAttributes(open: boolean, ids: PopoverIds) {
  return {
    "aria-haspopup": "dialog" as const,
    "aria-expanded": open ? ("true" as const) : ("false" as const),
    "aria-controls": open ? ids.content : undefined,
    "data-state": open ? ("open" as const) : ("closed" as const),
  };
}

/**
 * Tab inside an open popover. Modal: focus wraps around inside. Otherwise
 * tabbing past either end closes it and continues from the trigger.
 */
export function handlePopoverTab(
  event: { readonly key: string; readonly shiftKey: boolean; preventDefault(): void },
  context: {
    doc: FocusDocument;
    panel: FocusContainer;
    trigger: FocusableElement | null | undefined;
    modal: boolean;
    close: () => void;
  },
): void {
  if (event.key !== Keys.Tab) return;
  const { doc, panel, trigger, modal, close } = context;
  const target = getFocusTrapTarget<FocusableElement>(
    getTabbables(panel),
    doc.activeElement,
    event.shiftKey,
    panel,
  );
  if (!target) return; // somewhere in the middle: the browser moves focus
  // Focus on the panel itself, going forward: enter the content.
  const entering = doc.activeElement === panel && !event.shiftKey && target !== panel;
  if (modal || entering) {
    event.preventDefault();
    target.focus();
    return;
  }
  if (trigger) {
    event.preventDefault();
    focusAfterTabOut(doc, panel, trigger, event.shiftKey);
  }
  close();
}
