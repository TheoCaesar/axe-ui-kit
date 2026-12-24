import { VisuallyHidden } from "@nexa-ui/react";

export default function HiddenText() {
  return (
    <p>
      Inbox: 3<VisuallyHidden> new messages</VisuallyHidden>
    </p>
  );
}
