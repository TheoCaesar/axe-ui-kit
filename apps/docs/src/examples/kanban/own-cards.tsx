import type { KanbanColumnInput } from "@nexa-ui/core";
import { Avatar, Kanban } from "@nexa-ui/react";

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

export default function OwnCards() {
  return (
    <Kanban
      aria-label="Tasks"
      columnWidth="13rem"
      defaultColumns={columns}
      renderCard={(card) => (
        <span className="demo-row">
          <Avatar name={card.title} size="sm" />
          {card.title}
        </span>
      )}
    />
  );
}
