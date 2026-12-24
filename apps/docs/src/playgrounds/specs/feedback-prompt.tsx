import { FEEDBACK_SCALES, FEEDBACK_VARIANTS } from "@nexa-ui/core";
import { FeedbackPrompt } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    scale: oneOf(FEEDBACK_SCALES, "thumbs"),
    variant: oneOf(FEEDBACK_VARIANTS, "card"),
    comment: bool(true),
    bordered: bool(),
  },
  // A new key starts again.
  render: (props) => <FeedbackPrompt key={`${props.scale}${props.comment}`} {...props} />,
  react: (a) => `<FeedbackPrompt${a} onRate={save} onSubmit={send} />`,
  angular: (a) => `<nexa-feedback-prompt${a} (rated)="save($event)" (submitted)="send($event)" />`,
} satisfies PlaygroundSpec;
