import { Component } from "@angular/core";
import { NEXA_CHOICE_CARDS } from "@nexa-ui/angular";

@Component({
  selector: "demo-choice-cards-details",
  imports: [...NEXA_CHOICE_CARDS],
  template: `
    <nexa-choice-cards label="Delivery" value="post">
      <nexa-choice-card value="post" cardTitle="By post">It takes two days.</nexa-choice-card>
      <nexa-choice-card value="shop" cardTitle="Pick it up">The shop is open until six.</nexa-choice-card>
    </nexa-choice-cards>
  `,
})
export default class ChoiceCardsDetailsDemo {}
