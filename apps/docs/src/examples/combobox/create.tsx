import { Combobox } from "@nexa-ui/react";
import { useState } from "react";

export default function Create() {
  const [tags, setTags] = useState(["bug", "docs", "design"]);
  return (
    <div className="demo-field">
      <Combobox
        label="Tags"
        helperText="Type a new tag and press Enter."
        multiple
        creatable
        fullWidth
        options={tags.map((tag) => ({ value: tag, label: tag }))}
        onCreateOption={(tag) => setTags([...tags, tag])}
      />
    </div>
  );
}
