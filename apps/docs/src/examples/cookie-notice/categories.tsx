import { Button, CookieNotice } from "@nexa-ui/react";
import { useState } from "react";

const categories = [
  { value: "necessary", label: "Necessary", description: "Keeps you signed in.", required: true },
  { value: "video", label: "Videos", description: "Lets us show videos of other sites." },
];

export default function Categories() {
  const [accepted, setAccepted] = useState<string[] | null>(null);
  return (
    <div className="demo-stack">
      <CookieNotice
        placement="static"
        storageKey={null}
        categories={categories}
        open={!accepted}
        onDecide={(choice) => setAccepted(choice.accepted)}
      />
      {accepted && (
        <div className="demo-row">
          You allowed: {accepted.join(", ")}
          <Button size="sm" variant="secondary" onClick={() => setAccepted(null)}>
            Cookie settings
          </Button>
        </div>
      )}
    </div>
  );
}
