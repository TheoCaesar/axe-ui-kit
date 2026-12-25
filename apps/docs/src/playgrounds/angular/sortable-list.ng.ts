import { Component } from "@angular/core";
import { NEXA_SORTABLE_LIST } from "@nexa-ui/angular";
import { STEPS } from "../../examples/app-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-sortable-list",
  imports: [...NEXA_SORTABLE_LIST],
  template: `<nexa-sortable-list
    ariaLabel="Steps"
    [items]="steps"
    [size]="args().size"
    [handle]="args().handle"
    [variant]="args().variant"
    [bordered]="args().bordered"
    [numbered]="args().numbered"
    [moveButtons]="args().moveButtons"
    [removable]="args().removable"
    [disabled]="args().disabled"
  />`,
})
export default class PlaySortableList extends Play {
  readonly steps = STEPS;
}
