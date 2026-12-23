import { Input } from "@nexa-ui/react";
import { useState } from "react";

export default function Controlled() {
  const [name, setName] = useState("");
  return (
    <div className="demo-field">
      <Input label="Your name" value={name} onValueChange={setName} clearable fullWidth />
      <span>Hello {name || "stranger"}!</span>
    </div>
  );
}
