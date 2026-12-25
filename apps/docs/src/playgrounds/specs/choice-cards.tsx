import {
  CHOICE_CARDS_COLORS,
  CHOICE_CARDS_LAYOUTS,
  CHOICE_CARDS_MARKS,
  CHOICE_CARDS_SIZES,
  CHOICE_CARDS_VARIANTS,
} from "@nexa-ui/core";
import { ChoiceCard, ChoiceCards } from "@nexa-ui/react";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    variant: oneOf(CHOICE_CARDS_VARIANTS, "filled"),
    size: oneOf(CHOICE_CARDS_SIZES, "md"),
    color: oneOf(CHOICE_CARDS_COLORS, "primary"),
    mark: oneOf(CHOICE_CARDS_MARKS, "start"),
    layout: oneOf(CHOICE_CARDS_LAYOUTS, "row"),
    columns: number(2, 1, 3),
    bordered: bool(),
    disabled: bool(),
  },
  always: ["columns"],
  render: (props) => (
    <ChoiceCards label="Plan" defaultValue="team" {...props}>
      <ChoiceCard value="start" title="Start" description="For yourself" end="€ 0" />
      <ChoiceCard value="team" title="Team" description="Up to 20 people" end="€ 29" />
    </ChoiceCards>
  ),
  react: (a) => `<ChoiceCards label="Plan" value={plan} onValueChange={setPlan}${a}>
  <ChoiceCard value="start" title="Start" description="For yourself" end="€ 0" />
  <ChoiceCard value="team" title="Team" description="Up to 20 people" end="€ 29" />
</ChoiceCards>`,
  angular: (a) => `<nexa-choice-cards label="Plan" [(value)]="plan"${a}>
  <nexa-choice-card value="start" cardTitle="Start" description="For yourself">
    <span nexaChoiceCardEnd>€ 0</span>
  </nexa-choice-card>
  <nexa-choice-card value="team" cardTitle="Team" description="Up to 20 people">
    <span nexaChoiceCardEnd>€ 29</span>
  </nexa-choice-card>
</nexa-choice-cards>`,
} satisfies PlaygroundSpec;
