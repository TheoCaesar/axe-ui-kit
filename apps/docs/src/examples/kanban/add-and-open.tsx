import type { KanbanColumnInput } from "@nexa-ui/core";
import { Kanban } from "@nexa-ui/react";
import { useState } from "react";

const start: readonly KanbanColumnInput[] = [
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

export default function AddAndOpen() {
  const [columns, setColumns] = useState(start);
  const [last, setLast] = useState("Press a card, or move one");

  const add = (column: KanbanColumnInput) => {
    const card = { value: crypto.randomUUID(), title: "New card" };
    setColumns(columns.map((c) => (c === column ? { ...c, cards: [...c.cards, card] } : c)));
  };

  return (
    <div className="demo-stack">
      <Kanban
        aria-label="Tasks"
        columnWidth="13rem"
        columns={columns}
        onColumnsChange={setColumns}
        onMove={(move) => setLast(`${move.value} went to ${move.to.column}`)}
        onCardPress={(card) => setLast(`Opened ${card.title}`)}
        onAddCard={add}
      />
      <span>{last}</span>
    </div>
  );
}
