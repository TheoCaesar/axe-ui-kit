import { ExchangeConverter } from "@nexa-ui/react";
import { RATES } from "../finance-data";

export default function Fee() {
  return (
    <ExchangeConverter
      rates={RATES}
      locale="en"
      updated="24 December, 09:30"
      getFee={(amount) => Math.max(1, amount * 0.005)}
    />
  );
}
