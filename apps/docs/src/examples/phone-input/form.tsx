import type { PhoneProblem } from "@nexa-ui/core";
import { Button, PhoneInput } from "@nexa-ui/react";
import { useState } from "react";

export default function PhoneInputFormDemo() {
  const [phone, setPhone] = useState("");
  const [problem, setProblem] = useState<PhoneProblem | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <form
      style={{ display: "grid", gap: 12 }}
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <PhoneInput
        label="Mobile"
        defaultCountry="GB"
        required
        value={phone}
        onValueChange={(value, wrong) => {
          setPhone(value);
          setProblem(wrong);
        }}
      />
      <Button type="submit" disabled={!phone || problem !== null}>
        {sent ? "Sent" : "Send me a message"}
      </Button>
    </form>
  );
}
