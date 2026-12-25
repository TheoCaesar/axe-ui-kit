import { AccountNumberInput } from "@nexa-ui/react";

export default function Countries() {
  return (
    <AccountNumberInput
      label="IBAN"
      helperText="In the Netherlands, Belgium or Germany"
      countries={["NL", "BE", "DE"]}
      defaultValue="GB29NWBK60161331926819"
    />
  );
}
