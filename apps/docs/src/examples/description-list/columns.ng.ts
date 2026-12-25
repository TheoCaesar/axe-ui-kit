import { Component } from "@angular/core";
import { NEXA_DESCRIPTION_LIST } from "@nexa-ui/angular";

@Component({
  selector: "demo-description-list-columns",
  imports: [NEXA_DESCRIPTION_LIST],
  template: `
    <dl nexaDescriptionList layout="stacked" [columns]="2" variant="filled">
      <div nexaDescriptionItem label="Account holder">Ada Lovelace</div>
      <div nexaDescriptionItem label="Opened on">3 March 2021</div>
      <div nexaDescriptionItem label="Address" wide>12 Example Street, Amsterdam</div>
    </dl>
  `,
})
export default class Columns {}
