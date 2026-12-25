import { Button, ConfirmDialog } from "@nexa-ui/react";
import { useState } from "react";

export default function ConfirmDialogQuestionDemo() {
  const [answer, setAnswer] = useState("");
  return (
    <div>
      <ConfirmDialog
        title="Leave without saving?"
        description="Your text is not saved yet."
        color="primary"
        labels={{ confirm: "Leave", cancel: "Stay" }}
        onConfirm={() => setAnswer("You left.")}
        onCancel={() => setAnswer("You stayed.")}
        trigger={<Button variant="secondary">Leave</Button>}
      />
      <p role="status">{answer}</p>
    </div>
  );
}
