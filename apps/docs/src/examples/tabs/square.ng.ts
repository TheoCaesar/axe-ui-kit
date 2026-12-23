import { Component } from "@angular/core";
import { NEXA_TABS } from "@nexa-ui/angular";

@Component({
  selector: "demo-tabs-square",
  imports: [NEXA_TABS],
  template: `
    <nexa-tabs value="day" variant="square" radius="6">
      <div nexaTabList aria-label="Report">
        <button nexaTab value="day">Day</button>
        <button nexaTab value="week">Week</button>
        <button nexaTab value="month">Month</button>
      </div>
      <div nexaTabPanel value="day">Today so far.</div>
      <div nexaTabPanel value="week">The last seven days.</div>
      <div nexaTabPanel value="month">The whole month.</div>
    </nexa-tabs>
  `,
})
export default class Square {}
