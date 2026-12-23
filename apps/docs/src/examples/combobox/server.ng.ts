import { Component, signal } from "@angular/core";
import { NexaCombobox } from "@nexa-ui/angular";
import type { ListboxOption } from "@nexa-ui/core";
import { countries } from "./countries";

/** Plays the server. In your app this is a request. */
async function find(text: string) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return countries.filter((country) => country.label.toLowerCase().includes(text.toLowerCase()));
}

@Component({
  selector: "demo-combobox-server",
  imports: [NexaCombobox],
  template: `
    <div class="demo-field">
      <nexa-combobox
        label="Country"
        fullWidth
        [filter]="false"
        [loading]="loading()"
        [options]="options()"
        [emptyText]="text() ? 'No results' : 'Type to search'"
        (inputChange)="search($event)"
      />
    </div>
  `,
})
export default class Server {
  readonly text = signal("");
  readonly loading = signal(false);
  readonly options = signal<ListboxOption[]>([]);

  async search(typed: string) {
    this.text.set(typed);
    this.options.set([]);
    this.loading.set(typed !== "");
    if (!typed) return;
    const found = await find(typed);
    if (this.text() !== typed) return; // An older answer that came in late.
    this.options.set(found);
    this.loading.set(false);
  }
}
