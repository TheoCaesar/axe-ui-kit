import { Component } from "@angular/core";
import { NexaCascadingSelect } from "@nexa-ui/angular";
import { PLACES } from "../app-data";

@Component({
  selector: "demo-cascading-select-search",
  imports: [NexaCascadingSelect],
  template: `<nexa-cascading-select
    label="Place"
    [options]="places"
    searchable
    clearable
    helperText='Try "haar"'
  />`,
})
export default class CascadingSelectSearchDemo {
  readonly places = PLACES;
}
