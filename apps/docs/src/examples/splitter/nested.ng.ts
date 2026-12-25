import { Component } from "@angular/core";
import { NEXA_SPLITTER } from "@nexa-ui/angular";

@Component({
  selector: "demo-splitter-nested",
  imports: [...NEXA_SPLITTER],
  template: `
    <div style="height: 280px">
      <nexa-splitter bordered>
        <nexa-splitter-panel label="Files" defaultSize="25"
          ><div style="padding: 16px">Files</div></nexa-splitter-panel
        >
        <nexa-splitter-panel>
          <nexa-splitter orientation="vertical">
            <nexa-splitter-panel label="Code" defaultSize="65"
              ><div style="padding: 16px">Code</div></nexa-splitter-panel
            >
            <nexa-splitter-panel><div style="padding: 16px">Terminal</div></nexa-splitter-panel>
          </nexa-splitter>
        </nexa-splitter-panel>
      </nexa-splitter>
    </div>
  `,
})
export default class SplitterNestedDemo {}
