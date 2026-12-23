import { Alert, Button } from "@nexa-ui/react";
import { useState } from "react";

export default function AfterSave() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="demo-stack">
      <Button style={{ justifySelf: "start" }} disabled={saved} onClick={() => setSaved(true)}>
        Save
      </Button>
      {saved && (
        <Alert status="success" closable onOpenChange={setSaved}>
          Settings saved.
        </Alert>
      )}
    </div>
  );
}
