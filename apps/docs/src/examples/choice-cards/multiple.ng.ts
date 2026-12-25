import { Component, signal } from "@angular/core";
import { NEXA_CHOICE_CARDS } from "@nexa-ui/angular";

@Component({
  selector: "demo-choice-cards-multiple",
  imports: [...NEXA_CHOICE_CARDS],
  template: `
    <nexa-choice-cards
      label="Free extras"
      [helperText]="'Choose two. You have ' + extras().length + '.'"
      multiple
      max="2"
      columns="3"
      [(value)]="extras"
    >
      <nexa-choice-card value="wifi" cardTitle="Wifi" />
      <nexa-choice-card value="lunch" cardTitle="Lunch" />
      <nexa-choice-card value="parking" cardTitle="Parking" />
    </nexa-choice-cards>
  `,
})
export default class ChoiceCardsMultipleDemo {
  readonly extras = signal<readonly string[]>(["wifi"]);
}
