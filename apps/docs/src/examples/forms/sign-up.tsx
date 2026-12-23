import { Button, Checkbox, Input, Select } from "@nexa-ui/react";
import { useState, type SubmitEvent } from "react";

const roles = [
  { value: "designer", label: "Designer" },
  { value: "developer", label: "Developer" },
];

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [terms, setTerms] = useState(false);
  const [sent, setSent] = useState(false);
  const wrong = { email: !/^\S+@\S+\.\S+$/.test(email), role: !role, terms: !terms };
  const done = sent && !Object.values(wrong).includes(true);

  const send = (event: SubmitEvent) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <form className="demo-field" onSubmit={send} noValidate>
      <Input
        label="Email"
        type="email"
        required
        fullWidth
        value={email}
        onValueChange={setEmail}
        invalid={sent && wrong.email}
        errorText="Enter an email address, such as ada@example.com."
      />
      <Select
        label="Role"
        required
        fullWidth
        options={roles}
        value={role}
        onValueChange={setRole}
        invalid={sent && wrong.role}
        errorText="Choose your role."
      />
      <Checkbox
        checked={terms}
        onCheckedChange={setTerms}
        invalid={sent && wrong.terms}
        errorText="Accept the terms to go on."
      >
        I accept the terms
      </Checkbox>
      <Button type="submit">Sign up</Button>
      {done && <span role="status">Welcome, {email}!</span>}
    </form>
  );
}
