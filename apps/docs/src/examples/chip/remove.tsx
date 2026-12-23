import { Chip, ChipGroup } from "@nexa-ui/react";
import { useState } from "react";

export default function Remove() {
  const [tags, setTags] = useState(["design", "docs", "react", "angular"]);
  return (
    <ChipGroup aria-label="Tags" shape="rounded" color="info">
      {tags.map((tag) => (
        <Chip key={tag} onRemove={() => setTags(tags.filter((one) => one !== tag))}>
          {tag}
        </Chip>
      ))}
    </ChipGroup>
  );
}
