import { StatementTable } from "@nexa-ui/react";
import { TRANSACTIONS } from "../../examples/finance-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    hideSummary: bool(),
    showSearch: bool(),
    showExport: bool(true),
    filterDisplay: oneOf(["popover", "row"], "popover"),
    reorderable: bool(),
    resizable: bool(),
    pinnable: bool(),
    columnMenu: bool(),
    scrollBody: bool(),
    showColumns: bool(),
    showTotals: bool(),
    groupable: bool(),
    hideFilters: bool(),
    striped: bool(),
  },
  always: ["showExport"],
  wide: true,
  render: (props) => (
    <StatementTable transactions={TRANSACTIONS} openingBalance={1535} currency="EUR" locale="en" {...props} />
  ),
  react: (a) => `<StatementTable transactions={transactions} openingBalance={1535} currency="EUR"${a} />`,
  angular: (a) =>
    `<nexa-statement-table [transactions]="transactions" openingBalance="1535" currency="EUR"${a} />`,
} satisfies PlaygroundSpec;
