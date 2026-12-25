import { Component } from "@angular/core";
import { NEXA_SPLITTER } from "@nexa-ui/angular";

@Component({
  selector: "demo-splitter-remember",
  imports: [...NEXA_SPLITTER],
  template: `
    <div style="height: 200px">
      <nexa-splitter bordered storageKey="docs-splitter" stackBelow="md">
        <nexa-splitter-panel label="Left" min="20">
          <div style="padding: 16px">Move the line, and load this page again.</div>
        </nexa-splitter-panel>
        <nexa-splitter-panel min="20"><div style="padding: 16px">Right</div></nexa-splitter-panel>
      </nexa-splitter>
    </div>
  `,
})
export default class SplitterRememberDemo {}
