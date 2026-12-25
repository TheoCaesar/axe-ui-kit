import { Component } from "@angular/core";
import { NEXA_SPLITTER } from "@nexa-ui/angular";

@Component({
  selector: "demo-splitter-collapsible",
  imports: [...NEXA_SPLITTER],
  template: `
    <div style="height: 240px">
      <nexa-splitter bordered handle="grip">
        <nexa-splitter-panel label="Menu" defaultSize="30" min="160px" collapsible>
          <div style="padding: 16px">Never narrower than 160 pixels</div>
        </nexa-splitter-panel>
        <nexa-splitter-panel min="30"><div style="padding: 16px">Page</div></nexa-splitter-panel>
      </nexa-splitter>
    </div>
  `,
})
export default class SplitterCollapsibleDemo {}
