import { FEEDBACK_SCALES, FEEDBACK_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FeedbackPrompt, type FeedbackPromptProps } from "./feedback-prompt";

const meta = {
  title: "Components/Feedback prompt",
  component: FeedbackPrompt,
  args: { scale: "thumbs", variant: "card", comment: true, bordered: false },
  argTypes: {
    scale: { control: "inline-radio", options: FEEDBACK_SCALES },
    variant: { control: "inline-radio", options: FEEDBACK_VARIANTS },
  },
} satisfies Meta<FeedbackPromptProps>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo(args: FeedbackPromptProps) {
  const [answer, setAnswer] = useState("nothing yet");
  return (
    <div style={{ display: "grid", gap: 16, width: 420 }}>
      <FeedbackPrompt
        key={args.scale}
        {...args}
        onRate={(rating) => setAnswer(`rating ${rating}`)}
        onSubmit={({ rating, comment }) => setAnswer(`rating ${rating}, comment "${comment}"`)}
      />
      <span>You get: {answer}</span>
    </div>
  );
}
export const Thumbs: Story = { render: (args) => <Demo {...args} /> };
export const Faces: Story = {
  args: { scale: "faces", labels: { question: "How was your visit?" } },
  render: Thumbs.render,
};
/** For below an article, without a comment. */
export const Inline: Story = { args: { variant: "inline", comment: false }, render: Thumbs.render };
