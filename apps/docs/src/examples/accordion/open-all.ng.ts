import { Component, signal } from "@angular/core";
import { NEXA_ACCORDION, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-accordion-open-all",
  imports: [NEXA_ACCORDION, NexaButton],
  template: `
    <div class="demo-stack">
      <button nexaButton size="sm" variant="secondary" style="justify-self: start" (click)="toggleAll()">
        {{ open().length ? "Close all" : "Open all" }}
      </button>
      <nexa-accordion multiple [value]="open()" (valueChange)="open.set($event)">
        @for (q of questions; track q.id) {
          <nexa-accordion-item [value]="q.id" [heading]="q.question">{{ q.answer }}</nexa-accordion-item>
        }
      </nexa-accordion>
    </div>
  `,
})
export default class OpenAll {
  readonly questions = [
    { id: "cards", question: "Which cards do you accept?", answer: "All the common ones." },
    { id: "invoice", question: "Can I pay by invoice?", answer: "Yes, from ten people." },
  ];
  readonly open = signal<readonly string[]>([]);

  toggleAll() {
    this.open.set(this.open().length ? [] : this.questions.map((q) => q.id));
  }
}
