import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { SURFACE_VARIANTS, filterRows, type DataTableColumn, type DataTableState } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaDataTable } from "../data-table/data-table";
import { show } from "../finance/finance-story";
import { NexaFilterBar } from "./filter-bar";

interface Order {
  id: string;
  customer: string;
  status: string;
  amount: number;
  date: string;
}
const ORDERS: Order[] = [
  { id: "1041", customer: "Ada Lovelace", status: "Paid", amount: 120, date: "2026-12-01" },
  { id: "1042", customer: "Alan Turing", status: "Open", amount: 80, date: "2026-12-04" },
  { id: "1043", customer: "Grace Hopper", status: "Paid", amount: 310, date: "2026-12-09" },
  { id: "1044", customer: "Katherine Johnson", status: "Late", amount: 45, date: "2026-11-12" },
  { id: "1045", customer: "Margaret Hamilton", status: "Open", amount: 990, date: "2026-12-18" },
];
const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order" },
  { id: "customer", header: "Customer", filter: "text" },
  { id: "status", header: "Status", filter: "select" },
  { id: "amount", header: "Amount", filter: "number", align: "end" },
  { id: "date", header: "Date", filter: "date" },
];
const imports = [NexaButton, NexaDataTable, NexaFilterBar];
const props = () => ({
  columns: COLUMNS,
  data: ORDERS,
  state: {} as Partial<DataTableState>,
  left: (state: Partial<DataTableState>) => filterRows(ORDERS, COLUMNS, state),
});
const more = '[columns]="columns" [data]="data" [(state)]="state" [count]="left(state).length"';

const meta: Meta = {
  title: "Components/FilterBar",
  parameters: { layout: "padded" },
  args: { size: "md", variant: "plain", bordered: false, search: true },
  argTypes: {
    variant: { control: "select", options: SURFACE_VARIANTS },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: show("nexa-filter-bar", {
    imports,
    around: "display: grid; gap: 12px",
    more,
    after:
      '<nexa-data-table caption="Orders" filterDisplay="none" [columns]="columns" [data]="data" [(state)]="state" />',
    props,
  }),
};
export default meta;
type Story = StoryObj;

/** Press "Filter", and choose one. */
export const AboveATable: Story = {};
/** These are always on screen. The others come from the button. */
export const PinnedFilters: Story = { args: { pinned: ["status", "date"] } };
export const SavedFilters: Story = {
  args: {
    views: [
      { value: "all", label: "All orders" },
      { value: "open", label: "To do", filters: { status: ["Open", "Late"] } },
      { value: "big", label: "Above 100", filters: { amount: { min: 100 } } },
    ],
  },
};
export const ButtonsAtTheEnd: Story = {
  args: { variant: "filled" },
  render: show("nexa-filter-bar", {
    imports,
    more,
    around: "display: grid; gap: 12px",
    after:
      '<nexa-data-table caption="Orders" filterDisplay="none" [columns]="columns" [data]="data" [(state)]="state" />',
    inside:
      '<button nexaButton size="sm" (click)="exported = true">{{ exported ? "Exported" : "Export" }}</button>',
    props: () => ({ ...props(), exported: false }),
  }),
};
/** The same rows, in a list of your own. */
export const AboveYourOwnList: Story = {
  render: show("nexa-filter-bar", {
    imports,
    more,
    after:
      "<ul>@for (order of left(state); track order.id) { <li>{{ order.customer }}: {{ order.status }}</li> }</ul>",
    props,
  }),
};
export const InDutch: Story = {
  args: {
    locale: "nl-NL",
    labels: { search: "Zoeken", addFilter: "Filteren", clearFilters: "Wis alles" },
  },
};
