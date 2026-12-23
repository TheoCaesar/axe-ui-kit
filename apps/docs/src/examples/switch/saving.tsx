import { Switch } from "@nexa-ui/react";
import { useState } from "react";

export default function Saving() {
  const [on, setOn] = useState(false);
  const [saving, setSaving] = useState(false);

  const change = (next: boolean) => {
    setOn(next);
    setSaving(true);
    setTimeout(() => setSaving(false), 1200);
  };

  return (
    <Switch checked={on} onCheckedChange={change} loading={saving} helperText="Saved right away.">
      Email me about new comments
    </Switch>
  );
}
