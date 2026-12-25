import { Alert, TermsAcceptance } from "@nexa-ui/react";
import { useState } from "react";

export default function Answer() {
  const [answer, setAnswer] = useState("");
  return (
    <div className="demo-stack">
      <TermsAcceptance
        maxHeight={160}
        onAccept={() => setAnswer("You accepted the terms.")}
        onDecline={() => setAnswer("You declined the terms.")}
      >
        {["Your account", "Costs", "Your data", "Changes", "Ending it"].map((title) => (
          <p key={title}>
            <strong>{title}.</strong> This is an example, not a real agreement. It is only here so that there
            is something to scroll through. Your own text goes here, with headings, lists and links.
          </p>
        ))}
      </TermsAcceptance>
      {answer && <Alert>{answer}</Alert>}
    </div>
  );
}
