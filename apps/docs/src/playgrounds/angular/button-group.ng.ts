import { Component } from "@angular/core";
import { NEXA_BUTTON_GROUP, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-button-group",
  imports: [NexaButton, NEXA_BUTTON_GROUP],
  template: `
    <nexa-button-group
      aria-label="Document"
      [variant]="args().variant"
      [size]="args().size"
      [orientation]="args().orientation"
      [attached]="args().attached"
      [fullWidth]="args().fullWidth"
      [disabled]="args().disabled"
    >
      <button nexaButton>Edit</button>
      <button nexaButton>Copy</button>
      <button nexaButton>Share</button>
    </nexa-button-group>
  `,
})
export default class PlayButtonGroup extends Play {}
