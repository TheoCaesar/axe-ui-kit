import { AmountInput } from "@nexa-ui/react";
import { useState } from "react";

export default function Available() {
  const [currency, setCurrency] = useState("EUR");
  return (
    <AmountInput
      label="Amount"
      locale="en"
      defaultValue={1300}
      available={1250}
      currencies={["EUR", "USD", "GBP"]}
      currency={currency}
      onCurrencyChange={setCurrency}
    />
  );
}
