import { Textarea } from "@nexa-ui/react";

export default function Grow() {
  return (
    <div className="demo-field">
      <Textarea
        label="Message"
        helperText="Grows up to six lines."
        autoResize
        rows={2}
        maxRows={6}
        maxLength={280}
        showCount
        fullWidth
      />
    </div>
  );
}
