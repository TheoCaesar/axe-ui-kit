import { Component } from "@angular/core";
import type { KanbanColumnInput } from "@nexa-ui/core";
import { NEXA_KANBAN, NexaAvatar } from "@nexa-ui/angular";

@Component({
  selector: "demo-kanban-own-cards",
  imports: [...NEXA_KANBAN, NexaAvatar],
  template: `
    <nexa-kanban ariaLabel="Tasks" columnWidth="13rem" [columns]="columns">
      <ng-template nexaKanbanCard let-card>
        <span class="demo-row">
          <nexa-avatar [name]="card.title" size="sm" />
          {{ card.title }}
        </span>
      </ng-template>
    </nexa-kanban>
  `,
})
export default class KanbanOwnCardsDemo {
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
