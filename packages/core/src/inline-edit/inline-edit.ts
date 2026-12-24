import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless InlineEdit: text that turns into a field when you press it.
 *
 *   div.nexa-inline-edit                        data-editing
 *     button.nexa-inline-edit__view             reading: the text and a pencil
 *     div.nexa-inline-edit__editor              editing
 *       input or textarea.nexa-inline-edit__field
 *       div.nexa-inline-edit__buttons           save and cancel
 *     p.nexa-inline-edit__error[role=alert]
 *
 * Enter saves (Ctrl+Enter when there are several lines), Escape cancels.
 */

export const INLINE_EDIT_SIZES = ["sm", "md", "lg"] as const;
/** "lg" is for titles. */
export type InlineEditSize = (typeof INLINE_EDIT_SIZES)[number];

export interface InlineEditOptions {
  size?: InlineEditSize;
  /** Several lines. Enter then makes a new line, and Ctrl+Enter saves. */
  multiline?: boolean;
  /** Shows the save and cancel buttons. */
  buttons?: boolean;
  /** As wide as its container. */
  fullWidth?: boolean;
}
export const INLINE_EDIT_DEFAULTS: Required<InlineEditOptions> = {
  size: "md",
  multiline: false,
  buttons: true,
  fullWidth: false,
};
export const INLINE_EDIT_CLASS = "nexa-inline-edit";
export const INLINE_EDIT_ICON_PATH = "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4";

export interface InlineEditLabels {
  /** For screen readers, after the text. */
  edit: string;
  save: string;
  cancel: string;
}
export const INLINE_EDIT_LABELS: InlineEditLabels = { edit: "Edit", save: "Save", cancel: "Cancel" };

export function getInlineEditClassName(options: InlineEditOptions = {}): string {
  const o = resolveOptions(INLINE_EDIT_DEFAULTS, options);
  return cx(
    INLINE_EDIT_CLASS,
    `${INLINE_EDIT_CLASS}--${o.size}`,
    o.multiline && `${INLINE_EDIT_CLASS}--multiline`,
    o.fullWidth && `${INLINE_EDIT_CLASS}--full-width`,
  );
}

/** What a key does while editing. */
export function getInlineEditAction(
  event: {
    readonly key: string;
    readonly ctrlKey: boolean;
    readonly metaKey: boolean;
    readonly isComposing?: boolean;
  },
  multiline = false,
): "save" | "cancel" | null {
  // While someone types Japanese or Chinese, Enter picks a word.
  if (event.isComposing) return null;
  if (event.key === Keys.Escape) return "cancel";
  if (event.key === Keys.Enter && (!multiline || event.ctrlKey || event.metaKey)) return "save";
  return null;
}
