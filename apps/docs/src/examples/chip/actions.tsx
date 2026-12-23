import { Avatar, Chip } from "@nexa-ui/react";
import { useState } from "react";

export default function Actions() {
  const [asked, setAsked] = useState(false);
  return (
    <div className="demo-row">
      <Chip variant="outline" start={<Avatar name="Ada Lovelace" />} onClick={() => setAsked(true)}>
        {asked ? "Ada was asked" : "Ask Ada"}
      </Chip>
      <Chip variant="outline" href="#route">
        Show route
      </Chip>
    </div>
  );
}
