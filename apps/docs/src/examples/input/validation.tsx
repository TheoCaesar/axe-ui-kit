import { Input } from "@nexa-ui/react";
import { useState } from "react";

export default function Validation() {
  const [email, setEmail] = useState("");
  const [left, setLeft] = useState(false);
  const valid = /^\S+@\S+\.\S+$/.test(email);

  return (
    <div className="demo-field">
      <Input
        label="Email"
        type="email"
        required
        fullWidth
        value={email}
        onValueChange={setEmail}
        onBlur={() => setLeft(true)}
        invalid={left && !valid}
        helperText="Leave the field to check it."
        errorText={email ? "That is not an email address." : "We need your email address."}
      />
    </div>
  );
}
