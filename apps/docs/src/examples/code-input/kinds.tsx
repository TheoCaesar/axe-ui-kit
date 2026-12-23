import { CodeInput } from "@nexa-ui/react";

export default function Kinds() {
  return (
    <div className="demo-stack">
      <CodeInput label="In groups" groupSize={3} defaultValue="1234" />
      <CodeInput label="Voucher" type="alphanumeric" uppercase length={5} attached defaultValue="ab1" />
      <CodeInput label="PIN" length={4} mask autoComplete="off" variant="filled" defaultValue="12" />
    </div>
  );
}
