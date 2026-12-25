import { AccountNumberInput } from "@nexa-ui/react";

export default function Account() {
  return <AccountNumberInput label="Account number" type="account" digits={10} helperText="10 digits" />;
}
