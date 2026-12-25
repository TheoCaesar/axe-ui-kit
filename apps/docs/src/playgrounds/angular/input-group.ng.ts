import { Component } from "@angular/core";
import { NEXA_INPUT_GROUP, NexaInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-input-group",
  imports: [...NEXA_INPUT_GROUP, NexaInput],
  template: `
    <nexa-input-group
      [label]="args().label"
      [helperText]="args().helperText"
      [size]="args().size"
      [variant]="args().variant"
      [required]="args().required"
      [invalid]="args().invalid"
      [disabled]="args().disabled"
    >
      <span nexaInputGroupText>https://</span>
      <nexa-input placeholder="acme" />
      <span nexaInputGroupText>.com</span>
    </nexa-input-group>
  `,
})
export default class PlayInputGroup extends Play {}
