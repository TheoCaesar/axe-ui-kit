import { InlineEdit } from "@nexa-ui/react";

export default function Lines() {
  return (
    <div className="demo-field">
      <InlineEdit
        label="Description"
        multiline
        fullWidth
        defaultValue={"New tiles behind the sink.\nThe floor stays."}
      />
    </div>
  );
}
