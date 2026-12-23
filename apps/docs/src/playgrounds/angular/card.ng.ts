import { Component } from "@angular/core";
import { NEXA_CARD, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-card",
  imports: [NEXA_CARD, NexaButton],
  template: `
    <nexa-card
      [variant]="args().variant"
      [size]="args().size"
      [orientation]="args().orientation"
      [divided]="args().divided"
      [selected]="args().selected"
    >
      <nexa-card-media>
        <div class="demo-picture" role="img" aria-label="Hills at sunset"></div>
      </nexa-card-media>
      <nexa-card-header>
        <h3 nexaCardTitle>Weekend in Lisbon</h3>
        <p nexaCardDescription>3 nights</p>
      </nexa-card-header>
      <nexa-card-body>A small hotel in the old town.</nexa-card-body>
      <nexa-card-footer [align]="args().footerAlign">
        <button nexaButton size="sm">Book</button>
        <button nexaButton size="sm" variant="ghost">Details</button>
      </nexa-card-footer>
    </nexa-card>
  `,
})
export default class PlayCard extends Play {}
