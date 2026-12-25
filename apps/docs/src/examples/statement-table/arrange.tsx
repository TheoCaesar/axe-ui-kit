import { StatementTable } from "@nexa-ui/react";
import { TRANSACTIONS } from "../finance-data";

export default function Arrange() {
  return (
    <StatementTable
      transactions={TRANSACTIONS}
      openingBalance={1535}
      currency="EUR"
      locale="en"
      reorderable
      resizable
      pinnable
      columnMenu
      showTotals
      defaultState={{ pinned: { start: ["date"], end: ["balance"] } }}
    />
  );
}
