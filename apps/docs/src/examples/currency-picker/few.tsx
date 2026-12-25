import { CurrencyPicker } from "@nexa-ui/react";

export default function Few() {
  return <CurrencyPicker label="Pay in" locale="en" currencies={["EUR", "USD", "GBP"]} defaultValue="EUR" />;
}
