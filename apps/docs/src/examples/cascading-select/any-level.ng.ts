import { Component, signal } from "@angular/core";
import { NexaCascadingSelect } from "@nexa-ui/angular";
import { JsonPipe } from "@angular/common";
import { PLACES } from "../app-data";

@Component({
  selector: "demo-cascading-select-any-level",
  imports: [JsonPipe, NexaCascadingSelect],
  template: `
    <nexa-cascading-select label="Deliver to" [options]="places" anyLevel [(value)]="path" />
    <p>Your app gets: {{ path() | json }}</p>
  `,
})
export default class CascadingSelectAnyLevelDemo {
  readonly places = PLACES;
  readonly path = signal<readonly string[] | null>(["nl"]);
}
