import { FeedbackPrompt } from "@nexa-ui/react";

export default function Inline() {
  return (
    <FeedbackPrompt
      variant="inline"
      scale="faces"
      comment={false}
      labels={{ question: "How was this page?" }}
    />
  );
}
