import { BudgetBar } from "@nexa-ui/react";

export default function States() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <BudgetBar label="Groceries" spent={212} limit={400} currency="EUR" locale="en" elapsed={0.75} />
      <BudgetBar label="Restaurants" spent={182} limit={200} currency="EUR" locale="en" />
      <BudgetBar label="Shopping" spent={158} limit={120} currency="EUR" locale="en" />
    </div>
  );
}
