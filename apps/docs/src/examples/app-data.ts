import type { CascadeOption, DataTableColumn, NotificationItem } from "@nexa-ui/core";

export interface Order {
  id: string;
  customer: string;
  status: string;
  amount: number;
  date: string;
}
export const ORDERS: Order[] = [
  { id: "1041", customer: "Ada Lovelace", status: "Paid", amount: 120, date: "2026-12-01" },
  { id: "1042", customer: "Alan Turing", status: "Open", amount: 80, date: "2026-12-04" },
  { id: "1043", customer: "Grace Hopper", status: "Paid", amount: 310, date: "2026-12-09" },
  { id: "1044", customer: "Katherine Johnson", status: "Late", amount: 45, date: "2026-11-12" },
];
/** Only columns with a `filter` are in the bar. */
export const ORDER_COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order" },
  { id: "customer", header: "Customer", filter: "text" },
  { id: "status", header: "Status", filter: "select" },
  { id: "amount", header: "Amount", filter: "number", align: "end" },
  { id: "date", header: "Date", filter: "date" },
];

export const PLACES: CascadeOption[] = [
  {
    value: "nl",
    label: "Netherlands",
    children: [
      {
        value: "nh",
        label: "North Holland",
        children: [
          { value: "ams", label: "Amsterdam" },
          { value: "haa", label: "Haarlem" },
        ],
      },
      { value: "ut", label: "Utrecht", children: [{ value: "utr", label: "Utrecht city" }] },
    ],
  },
  { value: "be", label: "Belgium", children: [{ value: "gnt", label: "Ghent" }] },
];

export const NOTIFICATIONS: NotificationItem[] = [
  {
    value: "1",
    title: "Ann Lee mentioned you",
    description: "Can you look at the new header?",
    date: "2026-12-24T09:30",
    person: "Ann Lee",
    category: "mentions",
  },
  {
    value: "2",
    title: "Bob asks to join your team",
    date: "2026-12-24T08:10",
    person: "Bob Stone",
    actions: [
      { value: "accept", label: "Accept", primary: true },
      { value: "decline", label: "Decline" },
    ],
  },
  { value: "3", title: "Backup finished", date: "2026-12-23T23:00", color: "success", read: true },
];

export const STEPS = [
  { value: "design", label: "Design", description: "Two weeks" },
  { value: "build", label: "Build", description: "Four weeks" },
  { value: "test", label: "Test", description: "One week" },
];

/** The lines of some icons, 24 by 24. */
export const ICONS = {
  home: "M4 11l8-7 8 7v9H4zM10 20v-6h4v6",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  plus: "M12 5v14M5 12h14",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  person: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0",
  cube: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
};
