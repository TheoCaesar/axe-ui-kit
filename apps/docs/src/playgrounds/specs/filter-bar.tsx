import { SURFACE_VARIANTS } from "@nexa-ui/core";
import { FilterBar } from "@nexa-ui/react";
import { ORDERS, ORDER_COLUMNS } from "../../examples/app-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    size: oneOf(["sm", "md", "lg"], "md"),
    variant: oneOf(SURFACE_VARIANTS, "plain"),
    bordered: bool(),
    search: bool(true),
  },
  render: (props) => <FilterBar columns={ORDER_COLUMNS} data={ORDERS} pinned={["status"]} {...props} />,
  react: (a) =>
    `<FilterBar columns={columns} data={rows} pinned={["status"]} state={state} onStateChange={setState}${a} />`,
  angular: (a) =>
    `<nexa-filter-bar [columns]="columns" [data]="rows" [pinned]="['status']" [(state)]="state"${a} />`,
} satisfies PlaygroundSpec;
