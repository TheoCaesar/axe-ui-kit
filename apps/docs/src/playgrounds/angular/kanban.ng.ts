import { Component, signal } from "@angular/core";
import { NexaKanban } from "@nexa-ui/angular";
import type { KanbanColumnInput } from "@nexa-ui/core";
import { Play } from "../play.ng";

@Component({
  selector: "play-kanban",
  imports: [NexaKanban],
  template: `
    <nexa-kanban
      ariaLabel="Tasks"
      columnWidth="13rem"
      [(columns)]="columns"
      [variant]="args().variant"
      [size]="args().size"
      [reorderColumns]="args().reorderColumns"
      [enforceLimits]="args().enforceLimits"
      [readOnly]="args().readOnly"
    />
  `,
})
export default class PlayKanban extends Play {
  readonly columns = signal<readonly KanbanColumnInput[]>([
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
  ]);
}
