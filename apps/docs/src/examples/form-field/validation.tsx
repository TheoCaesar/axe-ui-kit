import { FormField } from "@nexa-ui/react";
import { useState } from "react";

export default function Validation() {
  const [email, setEmail] = useState("");
  const [left, setLeft] = useState(false);
  const error = !email ? "Fill in your email." : email.includes("@") ? "" : "This is not an email address.";

  return (
    <FormField
      label="Email"
      helperText="Leave the field to see the error."
      errorText={error}
      invalid={left && error !== ""}
      required
    >
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        onBlur={() => setLeft(true)}
      />
    </FormField>
  );
}
