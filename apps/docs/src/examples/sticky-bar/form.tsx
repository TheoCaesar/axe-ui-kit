import { Button, Input, StickyBar } from "@nexa-ui/react";

const fields = ["Name", "Street", "City", "Country", "Phone"];

export default function Form() {
  return (
    <div style={{ height: "18rem", overflow: "auto" }}>
      <div className="demo-stack" style={{ padding: "0.25rem 0.25rem 1rem" }}>
        {fields.map((field) => (
          <Input key={field} label={field} fullWidth />
        ))}
      </div>
      <StickyBar align="end">
        <Button variant="secondary">Cancel</Button>
        <Button>Save</Button>
      </StickyBar>
    </div>
  );
}
