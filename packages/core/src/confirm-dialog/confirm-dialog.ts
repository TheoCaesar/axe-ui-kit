import type { ButtonColor } from "../button/button";

/**
 * Headless ConfirmDialog: "Are you sure?" For things that can't be undone it
 * asks to type a word first, so that nobody does it by accident.
 *
 * It is a Dialog with role="alertdialog". Inside:
 *
 *   div.nexa-confirm
 *     span.nexa-confirm__icon
 *     ul.nexa-confirm__consequences           what will happen
 *     div.nexa-input.nexa-confirm__field      "Type delete to confirm"
 *     p.nexa-confirm__error[role=alert]       when it went wrong
 */

export const CONFIRM_DIALOG_COLORS = [
  "danger",
  "warning",
  "primary",
] as const satisfies readonly ButtonColor[];
export type ConfirmDialogColor = (typeof CONFIRM_DIALOG_COLORS)[number];

export interface ConfirmDialogOptions {
  color?: ConfirmDialogColor;
  /** What somebody has to type, such as the name of the project. Without it, a press is enough. */
  phrase?: string;
  /** Capitals don't matter. */
  ignoreCase?: boolean;
}

export interface ConfirmDialogLabels {
  title: string;
  confirm: string;
  cancel: string;
  /** Around the phrase, which is shown in bold. */
  typeBefore: string;
  typeAfter: string;
  /** Shown when `onConfirm` fails without a text. */
  failed: string;
  busy: string;
}
export const CONFIRM_DIALOG_LABELS: ConfirmDialogLabels = {
  title: "Are you sure?",
  confirm: "Confirm",
  cancel: "Cancel",
  typeBefore: "Type",
  typeAfter: "to confirm",
  failed: "That didn't work. Try again.",
  busy: "One moment",
};
export const CONFIRM_DIALOG_ICON_PATH =
  "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z";

const clean = (text: string) => text.normalize("NFC").trim().replace(/\s+/g, " ");

/** Is what was typed the phrase? Spaces around it don't matter. */
export function matchesPhrase(typed: string, { phrase, ignoreCase }: ConfirmDialogOptions): boolean {
  if (!phrase) return true;
  const [a, b] = [clean(typed), clean(phrase)];
  return ignoreCase ? a.toLowerCase() === b.toLowerCase() : a === b;
}

/** What `onConfirm` can give back: a text is what went wrong, false means "keep it open". */
export type ConfirmResult = void | boolean | string;

/** Runs it, and tells whether the dialog can close. */
export async function runConfirm(
  action: (() => ConfirmResult | Promise<ConfirmResult>) | undefined,
  labels: ConfirmDialogLabels = CONFIRM_DIALOG_LABELS,
): Promise<{ close: boolean; error: string }> {
  try {
    const result = await action?.();
    if (typeof result === "string" && result) return { close: false, error: result };
    return { close: result !== false, error: "" };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return { close: false, error: message || labels.failed };
  }
}
