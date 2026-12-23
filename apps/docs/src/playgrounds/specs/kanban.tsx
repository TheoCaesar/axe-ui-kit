import { KANBAN_SIZES, KANBAN_VARIANTS, type KanbanColumnInput } from "@nexa-ui/core";
import { Kanban } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const columns: readonly KanbanColumnInput[] = [
  {
    value: "todo",
    title: "To do",
    color: "neutral",
    cards: [
      { value: "login", title: "Login page", labels: [{ text: "Design", color: "info" }] },
      { value: "emails", title: "Welcome emails", description: "Three of them" },
    ],
  },
  {
    value: "doing",
    title: "Doing",
    color: "primary",
    limit: 2,
    cards: [
      { value: "search", title: "Search", labels: [{ text: "Bug", color: "danger" }] },
      { value: "payments", title: "Payments" },
    ],
  },
  { value: "done", title: "Done", color: "success", cards: [{ value: "logo", title: "New logo" }] },
];

export default {
  wide: true,
  controls: {
    variant: oneOf(KANBAN_VARIANTS, "filled"),
    size: oneOf(KANBAN_SIZES, "md"),
    reorderColumns: bool(),
    enforceLimits: bool(),
    readOnly: bool(),
  },
  render: (props) => <Kanban aria-label="Tasks" defaultColumns={columns} columnWidth="13rem" {...props} />,
  react: (a) => `<Kanban aria-label="Tasks" columns={columns} onColumnsChange={setColumns}${a} />`,
  angular: (a) => `<nexa-kanban ariaLabel="Tasks" [(columns)]="columns"${a} />`,
} satisfies PlaygroundSpec;
