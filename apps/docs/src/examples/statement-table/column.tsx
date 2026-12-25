import { StatementTable } from "@nexa-ui/react";
import { TRANSACTIONS } from "../finance-data";

export default function Column() {
  return (
    <StatementTable
      transactions={TRANSACTIONS}
      openingBalance={1535}
      currency="EUR"
      locale="en"
      columns={[{ id: "reference", header: "Reference", accessor: (row) => row.reference ?? "" }]}
    />
  );
}
