import { Combobox } from "@nexa-ui/react";
import { useState } from "react";
import { countries } from "./countries";

export default function Several() {
  const [chosen, setChosen] = useState(["nl", "gh"]);
  return (
    <div className="demo-field">
      <Combobox
        label="Countries"
        helperText="At most three."
        multiple
        maxSelected={3}
        clearable
        fullWidth
        options={countries}
        value={chosen}
        onValueChange={setChosen}
      />
    </div>
  );
}
