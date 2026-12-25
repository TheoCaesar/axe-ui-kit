import { Button, Input, InputGroup } from "@nexa-ui/react";
import { useState } from "react";

export default function InputGroupButtonDemo() {
  const [sent, setSent] = useState(false);
  return (
    <InputGroup label="Newsletter" helperText={sent ? "Thank you!" : "Once a month"} buttonVariant="primary">
      <Input type="email" placeholder="you@example.com" />
      <Button onClick={() => setSent(true)}>Subscribe</Button>
    </InputGroup>
  );
}
