import { FloatingActionButton } from "@nexa-ui/react";
import { useState } from "react";

export default function Actions() {
  const [last, setLast] = useState("nothing yet");
  return (
    <div style={{ position: "relative", height: "16rem" }}>
      You added: {last}
      <FloatingActionButton
        label="Add"
        position="absolute"
        actions={[
          { label: "Photo", onClick: () => setLast("a photo") },
          { label: "File", onClick: () => setLast("a file") },
          { label: "Note", onClick: () => setLast("a note") },
        ]}
      />
    </div>
  );
}
