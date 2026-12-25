import { SpendingBreakdown } from "@nexa-ui/react";
import { useState } from "react";
import { SPENDING } from "../finance-data";

const colors = ["#7c3aed", "#0891b2", "#db2777", "#ca8a04", "#16a34a"];
const items = SPENDING.map((one, i) => ({ ...one, color: colors[i] }));

export default function Choose() {
  const [category, setCategory] = useState("groceries");
  return (
    <SpendingBreakdown
      label="Spending in December"
      chart="bar"
      currency="EUR"
      locale="en"
      items={items}
      selected={category}
      onSelect={(row) => setCategory(row.category)}
    />
  );
}
