import { getInputClassName } from "../input/input";
import type { InputSize, InputVariant } from "../input/input";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";

/**
 * Headless TagsInput: type words, and each one becomes a tag. To choose from a
 * list use a Combobox with `multiple`.
 *
 * Anatomy. The field looks like an Input, so it uses the Input's classes:
 *
 *   div.nexa-input.nexa-tags-input
 *     label.nexa-input__label
 *     div.nexa-input__control
 *       div.nexa-tags-input__items
 *         span.nexa-tags-input__tag           one per tag
 *           span.nexa-tags-input__tag-label
 *           button.nexa-tags-input__remove    named "Remove" plus the tag
 *         input.nexa-input__native
 *       button.nexa-tags-input__clear         when clearable
 *     div.nexa-tags-input__items              here with tagsPosition="below"
 *     div.nexa-input__footer                  helper or error text, and the count
 *     span.nexa-tags-input__status            role="status": what was added or removed, for screen readers
 *
 * Keyboard: Enter or a comma adds. Backspace and ArrowLeft in an empty field go
 * to the last tag; there the arrows move and Backspace or Delete removes.
 */

export interface TagsInputOptions {
  variant?: InputVariant;
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;
  /** Shows a × that removes all tags. */
  clearable?: boolean;
  /** "below": the tags are under the field, so the field keeps its height. */
  tagsPosition?: TagsPosition;
}

export const TAGS_POSITIONS = ["inside", "below"] as const;
export type TagsPosition = (typeof TAGS_POSITIONS)[number];

export interface TagsInputRules {
  /** No more than this many tags. */
  max?: number;
  /** Characters that end a tag, next to Enter. Also splits text that is pasted. */
  delimiters?: readonly string[];
  /** The same tag more than once. */
  allowDuplicates?: boolean;
  /** Return false for a text that can't be a tag, or a text that says why. */
  validate?: (tag: string, tags: readonly string[]) => boolean | string;
  /** Changes a tag before it is added, such as to lower case. */
  transform?: (tag: string) => string;
}

export type TagRejection = "duplicate" | "max" | "invalid";

export interface RejectedTag {
  tag: string;
  reason: TagRejection;
  /** What `validate` said. */
  message?: string;
}

export interface TagsInputLabels {
  /** Name of the × on a tag. The tag is added to it. */
  remove: string;
  clear: string;
  added: (tags: string) => string;
  removed: (tags: string) => string;
  /** Shown when a tag is refused and `validate` gave no text. */
  rejected: (tag: string, reason: TagRejection) => string;
}

export const TAGS_INPUT_LABELS: TagsInputLabels = {
  remove: "Remove",
  clear: "Remove all",
  added: (tags) => `${tags} added`,
  removed: (tags) => `${tags} removed`,
  rejected: (tag, reason) => {
    if (reason === "duplicate") return `${tag} is already there`;
    return reason === "max" ? `${tag} was not added: the list is full` : `${tag} can't be added`;
  },
};

export const TAGS_INPUT_CLASS = "nexa-tags-input";
export const TAGS_INPUT_DELIMITERS: readonly string[] = [","];

export function getTagsInputClassName(options: TagsInputOptions = {}): string {
  return cx(
    getInputClassName(options),
    TAGS_INPUT_CLASS,
    options.tagsPosition === "below" && `${TAGS_INPUT_CLASS}--below`,
  );
}

/** Splits text at the delimiters and at new lines. */
export function splitTags(text: string, delimiters = TAGS_INPUT_DELIMITERS): string[] {
  let parts = text.split(/[\r\n\t]+/);
  for (const delimiter of delimiters) parts = parts.flatMap((part) => part.split(delimiter));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** Does typing this text end a tag? */
export function hasTagDelimiter(text: string, delimiters = TAGS_INPUT_DELIMITERS): boolean {
  return delimiters.some((delimiter) => text.includes(delimiter));
}

/** Adds the words in a text. What can't be added comes back in `rejected`. */
export function addTags(
  tags: readonly string[],
  text: string,
  rules: TagsInputRules = {},
): { tags: readonly string[]; added: string[]; rejected: RejectedTag[] } {
  const { max = Infinity, allowDuplicates = false, validate, transform } = rules;
  const next = [...tags];
  const added: string[] = [];
  const rejected: RejectedTag[] = [];
  for (const part of splitTags(text, rules.delimiters)) {
    const tag = transform ? transform(part) : part;
    if (!tag) continue;
    if (!allowDuplicates && next.includes(tag)) rejected.push({ tag, reason: "duplicate" });
    else if (next.length >= max) rejected.push({ tag, reason: "max" });
    else {
      const verdict = validate ? validate(tag, next) : true;
      if (verdict === true) {
        next.push(tag);
        added.push(tag);
      } else {
        const message = typeof verdict === "string" ? verdict : undefined;
        rejected.push({ tag, reason: "invalid", ...(message && { message }) });
      }
    }
  }
  return { tags: added.length ? next : tags, added, rejected };
}

/** The text to show for refused tags, each one once. */
export function getTagRejectionText(rejected: readonly RejectedTag[], labels: TagsInputLabels): string {
  return [...new Set(rejected.map((one) => one.message ?? labels.rejected(one.tag, one.reason)))].join(". ");
}

export function removeTag(tags: readonly string[], index: number): readonly string[] {
  return tags.filter((_, i) => i !== index);
}

/** -1 is the text field; anything else is the × of that tag. */
export type TagsInputFocus = number;

export type TagsInputKeyAction =
  { type: "add" } | { type: "focus"; index: TagsInputFocus } | { type: "remove" };

/** What a key does; null leaves it to the browser. */
export function getTagsInputKeyAction(
  event: { readonly key: string },
  state: {
    /** -1 for the text field. */
    index: TagsInputFocus;
    count: number;
    text: string;
    /** The cursor is before the first letter. */
    atStart: boolean;
    rtl?: boolean;
  },
): TagsInputKeyAction | null {
  const { index, count, text, atStart, rtl } = state;
  const { key } = event;
  const back = rtl ? Keys.ArrowRight : Keys.ArrowLeft;
  const forward = rtl ? Keys.ArrowLeft : Keys.ArrowRight;
  if (index === -1) {
    // With an empty field Enter sends the form, as usual.
    if (key === Keys.Enter && text.trim()) return { type: "add" };
    if ((key === back || key === "Backspace") && atStart && count > 0)
      return { type: "focus", index: count - 1 };
    return null;
  }
  if (key === "Backspace" || key === "Delete") return { type: "remove" };
  if (key === back) return { type: "focus", index: Math.max(0, index - 1) };
  if (key === forward) return { type: "focus", index: index + 1 >= count ? -1 : index + 1 };
  if (key === Keys.Home) return { type: "focus", index: 0 };
  if (key === Keys.End) return { type: "focus", index: -1 };
  return null;
}

/** What has focus after removing the tag at `index`: the one that takes its place, else the text field. */
export function getTagFocusAfterRemove(index: number, countAfter: number): TagsInputFocus {
  return index < countAfter ? index : -1;
}

/** "3 / 5", or null without a limit. */
export function getTagsCountText(count: number, max: number | undefined): string | null {
  return max === undefined ? null : `${count} / ${max}`;
}
