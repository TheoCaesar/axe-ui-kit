import { Component } from "@angular/core";
import { NEXA_DESCRIPTION_LIST } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-description-list",
  imports: [NEXA_DESCRIPTION_LIST],
  template: `<dl
    nexaDescriptionList
    [layout]="args().layout"
    [size]="args().size"
    [divided]="args().divided"
    [striped]="args().striped"
    [variant]="args().variant"
    [bordered]="args().bordered"
  >
    <div nexaDescriptionItem label="To" hint="Analytical Bank">Ada Lovelace</div>
    <div nexaDescriptionItem label="Amount">€250.00</div>
    <div nexaDescriptionItem label="Reference">Invoice 118</div>
  </dl>`,
})
export default class PlayDescriptionList extends Play {}
