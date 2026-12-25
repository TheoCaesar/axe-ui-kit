import { LoanCalculator } from "@nexa-ui/react";

export default function Mortgage() {
  return (
    <LoanCalculator
      currency="EUR"
      locale="en"
      variant="elevated"
      defaultValue={{ amount: 320_000, rate: 3.8, months: 360, type: "annuity" }}
      limits={{ minAmount: 50_000, maxAmount: 800_000, amountStep: 5000, maxMonths: 360, maxRate: 8 }}
    />
  );
}
