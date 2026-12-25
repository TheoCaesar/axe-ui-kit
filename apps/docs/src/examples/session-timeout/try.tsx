import { Button, SessionTimeout } from "@nexa-ui/react";
import { useState } from "react";

export default function Try() {
  const [signedIn, setSignedIn] = useState(false);
  return (
    <div className="demo-row">
      <Button disabled={signedIn} onClick={() => setSignedIn(true)}>
        {signedIn ? "Don't move for five seconds" : "Sign in"}
      </Button>
      <SessionTimeout timeout={25} warning={20} disabled={!signedIn} onTimeout={() => setSignedIn(false)} />
    </div>
  );
}
