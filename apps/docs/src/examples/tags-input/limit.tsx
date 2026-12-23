import { TagsInput } from "@nexa-ui/react";
import { useState } from "react";

export default function Limit() {
  const [topics, setTopics] = useState<readonly string[]>(["design", "code"]);

  return (
    <TagsInput
      label="Topics"
      helperText="At most three, 12 characters each."
      max={3}
      maxLength={12}
      clearable
      value={topics}
      onValueChange={setTopics}
    />
  );
}
