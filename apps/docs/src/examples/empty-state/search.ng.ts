import { Component, computed, signal } from "@angular/core";
import { NEXA_EMPTY_STATE, NEXA_LIST, NexaButton, NexaInput } from "@nexa-ui/angular";

const fruit = ["Apple", "Banana", "Cherry"];

@Component({
  selector: "demo-empty-state-search",
  imports: [NEXA_EMPTY_STATE, NEXA_LIST, NexaButton, NexaInput],
  template: `
    <div class="demo-field">
      <nexa-input label="Fruit" fullWidth [(value)]="query" />
      @if (found().length) {
        <ul nexaList>
          @for (name of found(); track name) {
            <li nexaListItem>{{ name }}</li>
          }
        </ul>
      } @else {
        <nexa-empty-state kind="search" size="sm" emptyTitle="Nothing found" announce>
          There is no fruit called “{{ query() }}”.
          <button nexaButton nexaEmptyStateAction size="sm" variant="secondary" (click)="query.set('')">
            Show all
          </button>
        </nexa-empty-state>
      }
    </div>
  `,
})
export default class Search {
  readonly query = signal("kiwi");
  readonly found = computed(() =>
    fruit.filter((name) => name.toLowerCase().includes(this.query().toLowerCase())),
  );
}
