import { Button, Input, LoadingOverlay } from "@nexa-ui/react";
import { useState } from "react";

export default function Saving() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  };
  return (
    <LoadingOverlay loading={saving} label="Saving…">
      <div className="demo-field">
        <Input label="City" defaultValue="London" fullWidth />
        <Button onClick={save}>Save</Button>
      </div>
    </LoadingOverlay>
  );
}
