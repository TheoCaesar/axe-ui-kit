import { Component } from "@angular/core";
import { NEXA_CHOICE_CARDS, NexaBadge } from "@nexa-ui/angular";

@Component({
  selector: "demo-choice-cards-plans",
  imports: [...NEXA_CHOICE_CARDS, NexaBadge],
  template: `
    <nexa-choice-cards label="Plan" columns="3" layout="stacked" mark="end" value="team">
      <nexa-choice-card value="start" cardTitle="Start" description="For yourself" />
      <nexa-choice-card value="team" cardTitle="Team" description="Up to 20 people">
        <span nexaBadge nexaChoiceCardEnd color="success">Popular</span>
      </nexa-choice-card>
      <nexa-choice-card value="big" cardTitle="Company" description="With your own server" />
    </nexa-choice-cards>
  `,
})
export default class ChoiceCardsPlansDemo {}
