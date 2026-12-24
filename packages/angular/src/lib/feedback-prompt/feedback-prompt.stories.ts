import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FEEDBACK_SCALES, FEEDBACK_VARIANTS, type FeedbackScale, type FeedbackVariant } from "@nexa-ui/core";
import { NexaFeedbackPrompt } from "./feedback-prompt";

type Args = {
  scale: FeedbackScale;
  variant: FeedbackVariant;
  comment: boolean;
  bordered: boolean;
  question: string;
};
const meta: Meta<Args> = {
  title: "Components/Feedback prompt",
  args: {
    scale: "thumbs",
    variant: "card",
    comment: true,
    bordered: false,
    question: "Was this helpful?",
  },
  argTypes: {
    scale: { control: "inline-radio", options: FEEDBACK_SCALES },
    variant: { control: "inline-radio", options: FEEDBACK_VARIANTS },
  },
  render: (args) => ({
    props: { ...args, answer: "nothing yet" },
    moduleMetadata: { imports: [NexaFeedbackPrompt] },
    template: `<div style="display: grid; gap: 16px; width: 420px">
      <nexa-feedback-prompt [scale]="scale" [variant]="variant" [comment]="comment" [bordered]="bordered"
        [labels]="{ question: question }" (rated)="answer = 'rating ' + $event"
        (submitted)="answer = 'rating ' + $event.rating + ', comment &quot;' + $event.comment + '&quot;'" />
      <span>You get: {{ answer }}</span>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Thumbs: Story = {};
export const Faces: Story = { args: { scale: "faces", question: "How was your visit?" } };
/** For below an article, without a comment. */
export const Inline: Story = { args: { variant: "inline", comment: false } };
