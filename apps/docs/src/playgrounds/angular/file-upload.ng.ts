import { Component } from "@angular/core";
import { NexaFileUpload } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-file-upload",
  imports: [NexaFileUpload],
  template: `
    <nexa-file-upload
      [label]="args().label"
      [hint]="args().hint"
      [accept]="args().accept"
      [maxSize]="args().maxSize"
      [variant]="args().variant"
      [view]="args().view"
      [preview]="args().preview"
      [maxFiles]="args().maxFiles"
      [size]="args().size"
      [multiple]="args().multiple"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayFileUpload extends Play {}
