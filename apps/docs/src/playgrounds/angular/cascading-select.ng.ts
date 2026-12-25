import { Component } from "@angular/core";
import { NexaCascadingSelect } from "@nexa-ui/angular";
import { PLACES } from "../../examples/app-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-cascading-select",
  imports: [NexaCascadingSelect],
  template: `<nexa-cascading-select
    [options]="places"
    [value]="path"
    [label]="args().label"
    [size]="args().size"
    [layout]="args().layout"
    [expandOn]="args().expandOn"
    [searchable]="args().searchable"
    [clearable]="args().clearable"
    [anyLevel]="args().anyLevel"
    [lastOnly]="args().lastOnly"
    [disabled]="args().disabled"
  />`,
})
export default class PlayCascadingSelect extends Play {
  readonly places = PLACES;
  readonly path = ["nl", "nh", "ams"];
}
