import type { KanbanColumnInput } from "@nexa-ui/core";
import { Kanban } from "@nexa-ui/react";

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

export default function Rules() {
  return (
    <Kanban
      aria-label="Tasks"
      columnWidth="13rem"
      defaultColumns={columns}
      enforceLimits
      // What is done stays done.
      canDrop={(card, to, from) => from.value !== "done"}
    />
  );
}
