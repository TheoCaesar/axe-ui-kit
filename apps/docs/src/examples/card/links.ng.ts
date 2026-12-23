import { Component, signal } from "@angular/core";
import { NEXA_CARD, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-card-links",
  imports: [NEXA_CARD, NexaButton],
  template: `
    <div class="demo-cards">
      @for (trip of trips; track trip.name) {
        <nexa-card>
          <nexa-card-header>
            <h3 nexaCardTitle>
              <a nexaCardLink [href]="'#' + trip.name">{{ trip.name }}</a>
            </h3>
            <p nexaCardDescription>{{ trip.nights }} nights</p>
          </nexa-card-header>
          <nexa-card-body>{{ trip.text }}</nexa-card-body>
          <nexa-card-footer>
            <button
              nexaButton
              size="sm"
              variant="secondary"
              [disabled]="saved().includes(trip.name)"
              (click)="save(trip.name)"
            >
              {{ saved().includes(trip.name) ? "Saved" : "Save" }}
            </button>
          </nexa-card-footer>
        </nexa-card>
      }
    </div>
  `,
})
export default class Links {
  readonly trips = [
    { name: "Lisbon", nights: 3, text: "Trams, tiles and custard tarts." },
    { name: "Oslo", nights: 4, text: "Museums, saunas and the fjord." },
  ];
  readonly saved = signal<string[]>([]);
  save(name: string) {
    this.saved.update((all) => [...all, name]);
  }
}
