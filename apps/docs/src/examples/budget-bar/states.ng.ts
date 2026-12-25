import { Component } from "@angular/core";
import { NexaBudgetBar } from "@nexa-ui/angular";

@Component({
  selector: "demo-budget-bar-states",
  imports: [NexaBudgetBar],
  template: `
    <div style="display: grid; gap: 20px">
      <nexa-budget-bar label="Groceries" spent="212" limit="400" currency="EUR" locale="en" elapsed="0.75" />
      <nexa-budget-bar label="Restaurants" spent="182" limit="200" currency="EUR" locale="en" />
      <nexa-budget-bar label="Shopping" spent="158" limit="120" currency="EUR" locale="en" />
    </div>
  `,
})
export default class States {}
