import { Button, SessionTimeout } from "@nexa-ui/react";
import { useState } from "react";
import { number } from "../controls";
import type { PlaygroundSpec } from "../playground";

function Try({ warning }: { warning: number }) {
  const [signedIn, setSignedIn] = useState(false);
  return (
    <>
      <Button disabled={signedIn} onClick={() => setSignedIn(true)}>
        {signedIn ? "Don't move for five seconds" : "Sign in"}
      </Button>
      <SessionTimeout
        timeout={warning + 5}
        warning={warning}
        disabled={!signedIn}
        onTimeout={() => setSignedIn(false)}
      />
    </>
  );
}

export default {
  controls: { warning: number(20, 20, 60) },
  always: ["warning"],
  render: (props) => <Try {...props} />,
  react: (a) => `<SessionTimeout timeout={300}${a} onTimeout={signOut} onStay={keepSession} />`,
  angular: (a) =>
    `<nexa-session-timeout timeout="300"${a} (timedOut)="signOut()" (stayed)="keepSession()" />`,
} satisfies PlaygroundSpec;
