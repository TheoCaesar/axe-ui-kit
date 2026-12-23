import { Component, computed, resource, signal } from "@angular/core";
import { NexaCommandMenu } from "@nexa-ui/angular";

const cities = ["Amsterdam", "Berlin", "Lisbon", "London", "Madrid", "Paris", "Rome", "Vienna"];

/** Stands in for your server. */
const search = (query: string) =>
  new Promise<string[]>((resolve) =>
    setTimeout(() => resolve(cities.filter((city) => city.toLowerCase().includes(query.toLowerCase()))), 500),
  );

@Component({
  selector: "demo-command-palette-server",
  imports: [NexaCommandMenu],
  template: `
    <div style="width: 420px; max-width: 100%">
      <nexa-command-menu
        [items]="items()"
        [filter]="false"
        [(query)]="query"
        [loading]="cities.isLoading()"
        [labels]="{ title: 'Cities', placeholder: 'Search for a city…' }"
      />
    </div>
  `,
})
export default class CommandPaletteServerDemo {
  readonly query = signal("");
  readonly cities = resource({ params: () => this.query(), loader: ({ params }) => search(params) });
  readonly items = computed(() => (this.cities.value() ?? []).map((name) => ({ value: name, label: name })));
}
