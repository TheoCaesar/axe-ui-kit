import { Avatar, Badge, Button, Checkbox, DatePicker, Input, Progress } from "@nexa-ui/react";
import { useState } from "react";

const steps = ["Draw the page", "Build it", "Ship it"];

export default function Task() {
  const [done, setDone] = useState([true, true, false]);
  const count = done.filter(Boolean).length;
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Avatar name="Ada Lovelace" size="sm" />
        <strong>New website</strong>
        <Badge color={count === 3 ? "success" : "info"}>{count === 3 ? "Done" : "Busy"}</Badge>
      </div>
      <Progress label="Progress" value={count} max={3} showValue />
      {steps.map((step, index) => (
        <Checkbox
          key={step}
          checked={done[index]}
          onCheckedChange={(checked) => setDone(done.map((old, i) => (i === index ? checked : old)))}
        >
          {step}
        </Checkbox>
      ))}
      <Input label="Note" placeholder="What is left?" clearable fullWidth />
      <DatePicker label="Due" defaultValue="2027-01-31" fullWidth />
      <Button fullWidth>Save</Button>
    </div>
  );
}
