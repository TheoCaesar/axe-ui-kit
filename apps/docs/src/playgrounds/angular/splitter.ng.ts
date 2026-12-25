import { Component } from "@angular/core";
import { NEXA_SPLITTER } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-splitter",
  imports: [...NEXA_SPLITTER],
  template: `
    <div style="height: 220px">
      <nexa-splitter
        [orientation]="args().orientation"
        [handle]="args().handle"
        [bordered]="args().bordered"
        [disabled]="args().disabled"
      >
        <nexa-splitter-panel label="Folders" defaultSize="30" min="15"
          ><div style="padding: 16px">Folders</div></nexa-splitter-panel
        >
        <nexa-splitter-panel min="20"><div style="padding: 16px">Messages</div></nexa-splitter-panel>
      </nexa-splitter>
    </div>
  `,
})
export default class PlaySplitter extends Play {}
