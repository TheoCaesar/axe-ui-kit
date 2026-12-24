import {
  COPY_ICON_PATHS,
  FEEDBACK_CLASS,
  FEEDBACK_LABELS,
  FEEDBACK_RATINGS,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getFeedbackClassName,
  type FeedbackAnswer,
  type FeedbackLabels,
  type FeedbackPromptOptions,
  type FeedbackRatingInput,
  type FeedbackStep,
} from "@nexa-ui/core";
import { useEffect, useRef, useState, type FormHTMLAttributes, type Ref } from "react";
import { Button } from "../button/button";
import { Textarea } from "../textarea/textarea";
import { PathIcon } from "../utils/icon";

export interface FeedbackPromptProps
  extends FeedbackPromptOptions, Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "children"> {
  /** Your own ratings, in place of those of `scale`. */
  ratings?: readonly FeedbackRatingInput[];
  /** Asks for a comment after the rating. */
  comment?: boolean;
  labels?: Partial<FeedbackLabels>;
  /** Called at once when somebody picks a rating, so you have it even when nothing follows. */
  onRate?: (rating: string) => void;
  /** Called at the end, with the comment. */
  onSubmit?: (answer: FeedbackAnswer) => void;
  ref?: Ref<HTMLFormElement>;
}

/** "Was this helpful?", with room for a comment. */
export function FeedbackPrompt({
  scale = "thumbs",
  variant,
  bordered,
  ratings = FEEDBACK_RATINGS[scale],
  comment = true,
  labels,
  onRate,
  onSubmit,
  className,
  ...rest
}: FeedbackPromptProps) {
  const [step, setStep] = useState<FeedbackStep>("ask");
  const [rating, setRating] = useState<string | null>(null);
  const [text, setText] = useState("");
  const thanksRef = useRef<HTMLParagraphElement>(null);
  const texts = { ...FEEDBACK_LABELS, ...labels };

  // The button that had the focus is gone.
  useEffect(() => {
    if (step === "done") thanksRef.current?.focus();
  }, [step]);

  const rate = (next: string) => {
    if (next === rating) return;
    setRating(next);
    onRate?.(next);
    if (comment) {
      setStep("comment");
      return;
    }
    setStep("done");
    onSubmit?.({ rating: next, comment: "" });
  };

  return (
    <form
      {...rest}
      className={cx(getFeedbackClassName({ scale, variant, bordered }), className)}
      data-step={step}
      onSubmit={(event) => {
        event.preventDefault();
        if (rating === null) return;
        setStep("done");
        onSubmit?.({ rating, comment: text.trim() });
      }}
    >
      {step !== "done" && (
        <fieldset className={`${FEEDBACK_CLASS}__question`}>
          <legend>{texts.question}</legend>
          <span className={`${FEEDBACK_CLASS}__ratings`}>
            {ratings.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`${FEEDBACK_CLASS}__rating`}
                aria-pressed={option.value === rating}
                title={scale === "faces" ? option.label : undefined}
                onClick={() => rate(option.value)}
              >
                <PathIcon d={option.iconPath} />
                <span className={scale === "faces" ? VISUALLY_HIDDEN_CLASS : undefined}>{option.label}</span>
              </button>
            ))}
          </span>
        </fieldset>
      )}
      {step === "comment" && (
        <div className={`${FEEDBACK_CLASS}__comment`}>
          <Textarea
            label={texts.comment}
            placeholder={texts.placeholder}
            fullWidth
            rows={3}
            value={text}
            onValueChange={setText}
          />
          <Button type="submit" size="sm">
            {texts.send}
          </Button>
        </div>
      )}
      <div role="status">
        {step === "done" && (
          <p ref={thanksRef} tabIndex={-1} className={`${FEEDBACK_CLASS}__thanks`}>
            <PathIcon d={COPY_ICON_PATHS.copied} />
            {texts.thanks}
          </p>
        )}
      </div>
    </form>
  );
}
