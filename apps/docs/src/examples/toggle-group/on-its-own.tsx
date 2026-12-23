import { Toggle } from "@nexa-ui/react";
import { useState } from "react";

export default function OnItsOwn() {
  const [following, setFollowing] = useState(false);
  return (
    <Toggle variant="outline" color="primary" pressed={following} onPressedChange={setFollowing}>
      Follow
    </Toggle>
  );
}
