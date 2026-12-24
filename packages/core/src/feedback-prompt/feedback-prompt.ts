import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless FeedbackPrompt: "Was this helpful?", with room for a comment.
 *
 *   form.nexa-feedback                        data-step="ask" | "comment" | "done"
 *     fieldset.nexa-feedback__question
 *       legend
 *       button.nexa-feedback__rating          aria-pressed
 *     div.nexa-feedback__comment              after a rating: a textarea and "Send"
 *     p.nexa-feedback__thanks[role=status]
 */

export const FEEDBACK_SCALES = ["thumbs", "faces"] as const;
export const FEEDBACK_VARIANTS = ["card", "inline"] as const;
export type FeedbackScale = (typeof FEEDBACK_SCALES)[number];
/** "card": a box of its own. "inline": one line, such as at the end of an article. */
export type FeedbackVariant = (typeof FEEDBACK_VARIANTS)[number];
export type FeedbackStep = "ask" | "comment" | "done";

export interface FeedbackPromptOptions {
  scale?: FeedbackScale;
  variant?: FeedbackVariant;
  /** A thin line around it. */
  bordered?: boolean;
}
export const FEEDBACK_DEFAULTS: Required<FeedbackPromptOptions> = {
  scale: "thumbs",
  variant: "card",
  bordered: false,
};
export const FEEDBACK_CLASS = "nexa-feedback";

export interface FeedbackRatingInput {
  /** What you get back: "up", "down", or 1 to 4. */
  value: string;
  label: string;
  iconPath: string;
}
const FACE = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9.5h.01M15 9.5h.01";
export const FEEDBACK_RATINGS: Record<FeedbackScale, readonly FeedbackRatingInput[]> = {
  thumbs: [
    {
      value: "up",
      label: "Yes",
      iconPath:
        "M7 10v11M7 10l4-8a2.8 2.8 0 0 1 3 3.5L13.2 10H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 21H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3z",
    },
    {
      value: "down",
      label: "No",
      iconPath:
        "M17 14V3M17 14l-4 8a2.8 2.8 0 0 1-3-3.5l.8-4.5H5a2 2 0 0 1-2-2.3l1.2-7A2 2 0 0 1 6.2 3H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-3z",
    },
  ],
  faces: [
    { value: "1", label: "Bad", iconPath: `${FACE}M8 16.5a4.5 4.5 0 0 1 8 0` },
    { value: "2", label: "Could be better", iconPath: `${FACE}M8.5 15.5h7` },
    { value: "3", label: "Good", iconPath: `${FACE}M8.5 14.5a4.5 4.5 0 0 0 7 0` },
    { value: "4", label: "Great", iconPath: `${FACE}M7.5 13.5h9a4.5 4.5 0 0 1-9 0z` },
  ],
};

export interface FeedbackLabels {
  question: string;
  comment: string;
  placeholder: string;
  send: string;
  thanks: string;
}
export const FEEDBACK_LABELS: FeedbackLabels = {
  question: "Was this helpful?",
  comment: "What could be better? (optional)",
  placeholder: "Your idea or problem",
  send: "Send",
  thanks: "Thank you for your feedback!",
};

export interface FeedbackAnswer {
  rating: string;
  comment: string;
}

export function getFeedbackClassName(options: FeedbackPromptOptions = {}): string {
  const o = resolveOptions(FEEDBACK_DEFAULTS, options);
  return cx(
    FEEDBACK_CLASS,
    `${FEEDBACK_CLASS}--${o.variant}`,
    `${FEEDBACK_CLASS}--${o.scale}`,
    o.bordered && `${FEEDBACK_CLASS}--bordered`,
  );
}
