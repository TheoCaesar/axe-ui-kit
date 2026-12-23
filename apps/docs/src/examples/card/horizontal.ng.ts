import { Component } from "@angular/core";
import { NEXA_CARD, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-card-horizontal",
  imports: [NEXA_CARD, NexaButton],
  template: `
    <nexa-card orientation="horizontal">
      <nexa-card-media>
        <div class="demo-picture" role="img" aria-label="Hills at sunset"></div>
      </nexa-card-media>
      <nexa-card-header>
        <h3 nexaCardTitle>Weekend in Lisbon</h3>
        <p nexaCardDescription>3 nights, breakfast included</p>
      </nexa-card-header>
      <nexa-card-body>A small hotel in the old town, close to the tram and the river.</nexa-card-body>
      <nexa-card-footer align="end">
        <button nexaButton size="sm">Book</button>
      </nexa-card-footer>
    </nexa-card>
  `,
})
export default class Horizontal {}
