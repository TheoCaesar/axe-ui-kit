import { Component } from "@angular/core";
import { NexaCascadingSelect } from "@nexa-ui/angular";
import type { CascadeOption } from "@nexa-ui/core";

@Component({
  selector: "demo-cascading-select-loading",
  imports: [NexaCascadingSelect],
  template: `<nexa-cascading-select label="Person" [options]="teams" [loadChildren]="loadPeople" />`,
})
export default class CascadingSelectLoadingDemo {
  readonly teams: CascadeOption[] = [
    { value: "design", label: "Design", hasChildren: true },
    { value: "sales", label: "Sales", hasChildren: true },
  ];
  /** In your app: fetch("/teams/" + option.value) */
  readonly loadPeople = async (team: CascadeOption): Promise<CascadeOption[]> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return ["Ann", "Bob"].map((name) => ({ value: name, label: `${name} (${team.label})` }));
  };
}
