import { Component } from "@angular/core";
import { NEXA_NOTIFICATIONS } from "@nexa-ui/angular";
import { NOTIFICATIONS } from "../../examples/app-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-notifications-panel",
  imports: [...NEXA_NOTIFICATIONS],
  template: `<nexa-notifications-panel
    [items]="items"
    today="2026-12-24"
    locale="en"
    [size]="args().size"
    [variant]="args().variant"
    [groupBy]="args().groupBy"
    [bordered]="args().bordered"
    [removable]="args().removable"
  />`,
})
export default class PlayNotificationsPanel extends Play {
  readonly items = NOTIFICATIONS;
}
