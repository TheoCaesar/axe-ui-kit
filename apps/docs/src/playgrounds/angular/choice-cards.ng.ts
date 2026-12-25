import { Component } from "@angular/core";
import { NEXA_CHOICE_CARDS } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-choice-cards",
  imports: [...NEXA_CHOICE_CARDS],
  template: `
    <nexa-choice-cards
      label="Plan"
      value="team"
      [variant]="args().variant"
      [size]="args().size"
      [color]="args().color"
      [mark]="args().mark"
      [layout]="args().layout"
      [columns]="args().columns"
      [bordered]="args().bordered"
      [disabled]="args().disabled"
    >
      <nexa-choice-card value="start" cardTitle="Start" description="For yourself"
        ><span nexaChoiceCardEnd>€ 0</span></nexa-choice-card
      >
      <nexa-choice-card value="team" cardTitle="Team" description="Up to 20 people"
        ><span nexaChoiceCardEnd>€ 29</span></nexa-choice-card
      >
    </nexa-choice-cards>
  `,
})
export default class PlayChoiceCards extends Play {}
