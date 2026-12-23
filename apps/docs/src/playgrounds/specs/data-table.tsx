import {
  DATA_TABLE_PAGINATION_POSITIONS,
  DATA_TABLE_SIZES,
  DATA_TABLE_VARIANTS,
  PAGINATION_ALIGNMENTS,
} from "@nexa-ui/core";
import { DataTable, type DataTableColumnDef } from "@nexa-ui/react";
import type { CSSProperties } from "react";
import { people, toEuro, type Person } from "../../examples/data-table/people";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name", filter: "text" },
  { id: "team", header: "Team", filter: "select" },
  { id: "city", header: "City", filter: "select" },
  { id: "started", header: "Started", filter: "date" },
  { id: "salary", header: "Salary", align: "end", aggregate: "sum", format: toEuro },
];

export default {
  wide: true,
  controls: {
    variant: oneOf(DATA_TABLE_VARIANTS, "outline"),
    size: oneOf(DATA_TABLE_SIZES, "md"),
    selection: oneOf(["none", "single", "multiple"], "none"),
    paginationPosition: oneOf(DATA_TABLE_PAGINATION_POSITIONS, "bottom"),
    paginationAlign: oneOf(PAGINATION_ALIGNMENTS, "start"),
    scrollBody: bool(),
    showSearch: bool(true),
    showColumns: bool(),
    showDensity: bool(),
    showExport: bool(),
    showTotals: bool(),
    columnMenu: bool(),
    groupable: bool(),
    resizable: bool(),
    reorderable: bool(),
    pinnable: bool(),
    striped: bool(),
    gridLines: bool(),
    loading: bool(),
  },
  always: ["showSearch"],
  // The variable leaves the table less room than the window, so you can see what `scrollBody` does with ten rows.
  render: (props) => (
    <div style={{ "--nexa-data-table-inset": "calc(100dvh - 26rem)" } as CSSProperties}>
      <DataTable aria-label="People" columns={columns} data={people} {...props} />
    </div>
  ),
  react: (a) => `<DataTable aria-label="People" columns={columns} data={people}${a} />`,
  angular: (a) => `<nexa-data-table ariaLabel="People" [columns]="columns" [data]="people"${a} />`,
} satisfies PlaygroundSpec;
