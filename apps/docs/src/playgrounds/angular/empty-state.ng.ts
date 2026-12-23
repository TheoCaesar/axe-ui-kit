import { Component } from "@angular/core";
import { NEXA_EMPTY_STATE, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-empty-state",
  imports: [NEXA_EMPTY_STATE, NexaButton],
  template: `
    <nexa-empty-state
      [emptyTitle]="args().title"
      [kind]="args().kind"
      [variant]="args().variant"
      [size]="args().size"
      [align]="args().align"
    >
      {{ args().message }}
      <button nexaButton nexaEmptyStateAction size="sm">New project</button>
    </nexa-empty-state>
  `,
})
export default class PlayEmptyState extends Play {}
