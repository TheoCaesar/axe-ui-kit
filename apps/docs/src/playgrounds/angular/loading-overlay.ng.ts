import { Component } from "@angular/core";
import { NEXA_CARD, NEXA_LOADING_OVERLAY, NexaButton, NexaInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-loading-overlay",
  imports: [NEXA_CARD, NEXA_LOADING_OVERLAY, NexaButton, NexaInput],
  template: `
    <nexa-loading-overlay
      [loading]="args().loading"
      [label]="args().label"
      [veil]="args().veil"
      [blur]="args().blur"
    >
      <nexa-card>
        <nexa-card-body class="demo-stack">
          <nexa-input label="Name" value="Ada Lovelace" />
          <button nexaButton>Save</button>
        </nexa-card-body>
      </nexa-card>
    </nexa-loading-overlay>
  `,
})
export default class PlayLoadingOverlay extends Play {}
