import { Component } from "@angular/core";
import { NexaFilterBar } from "@nexa-ui/angular";
import { ORDERS, ORDER_COLUMNS } from "../../examples/app-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-filter-bar",
  imports: [NexaFilterBar],
  template: `<nexa-filter-bar
    [columns]="columns"
    [data]="data"
    [pinned]="pinned"
    [size]="args().size"
    [variant]="args().variant"
    [bordered]="args().bordered"
    [search]="args().search"
  />`,
})
export default class PlayFilterBar extends Play {
  readonly columns = ORDER_COLUMNS;
  readonly data = ORDERS;
  readonly pinned = ["status"];
}
