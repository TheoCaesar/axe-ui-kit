import { Component, signal } from "@angular/core";
import type { KanbanColumnInput } from "@nexa-ui/core";
import { NexaKanban } from "@nexa-ui/angular";

@Component({
  selector: "demo-kanban-add-and-open",
  imports: [NexaKanban],
  template: `
    <div class="demo-stack">
      <nexa-kanban
        ariaLabel="Tasks"
        columnWidth="13rem"
        pressable
        addable
        [(columns)]="columns"
        (itemMove)="last.set($event.value + ' went to ' + $event.to.column)"
        (cardPress)="last.set('Opened ' + $event.card.title)"
        (cardAdd)="add($event)"
      />
      <span>{{ last() }}</span>
    </div>
  `,
})
export default class KanbanAddAndOpenDemo {
  readonly last = signal("Press a card, or move one");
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

  add(column: KanbanColumnInput) {
    const card = { value: crypto.randomUUID(), title: "New card" };
    this.columns.update((columns) =>
      columns.map((c) => (c === column ? { ...c, cards: [...c.cards, card] } : c)),
    );
  }
}
