import { Component } from "@angular/core";
import type { KanbanCanDrop, KanbanColumnInput } from "@nexa-ui/core";
import { NexaKanban } from "@nexa-ui/angular";

@Component({
  selector: "demo-kanban-rules",
  imports: [NexaKanban],
  template: `
    <nexa-kanban
      ariaLabel="Tasks"
      columnWidth="13rem"
      enforceLimits
      [columns]="columns"
      [canDrop]="canDrop"
    />
  `,
})
export default class KanbanRulesDemo {
  // What is done stays done.
  readonly canDrop: KanbanCanDrop = (card, to, from) => from.value !== "done";
  readonly columns: readonly KanbanColumnInput[] = [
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
}
