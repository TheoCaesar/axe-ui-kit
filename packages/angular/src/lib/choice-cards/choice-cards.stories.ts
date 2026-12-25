import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  CHOICE_CARDS_COLORS,
  CHOICE_CARDS_LAYOUTS,
  CHOICE_CARDS_MARKS,
  CHOICE_CARDS_SIZES,
  CHOICE_CARDS_VARIANTS,
} from "@nexa-ui/core";
import { NexaBadge } from "../badge/badge";
import { bind, show } from "../finance/finance-story";
import { NEXA_CHOICE_CARDS } from "./choice-cards";

const imports = [NexaBadge, ...NEXA_CHOICE_CARDS];
const inside = `<nexa-choice-card value="start" cardTitle="Start" description="For yourself"><span nexaChoiceCardEnd>€ 0</span></nexa-choice-card>
  <nexa-choice-card value="team" cardTitle="Team" description="Up to 20 people"><span nexaBadge nexaChoiceCardEnd color="success">Popular</span></nexa-choice-card>
  <nexa-choice-card value="big" cardTitle="Company" description="With your own server"><span nexaChoiceCardEnd>€ 99</span></nexa-choice-card>`;
const meta: Meta = {
  title: "Components/ChoiceCards",
  parameters: { layout: "padded" },
  args: {
    label: "Plan",
    variant: "filled",
    size: "md",
    color: "primary",
    mark: "start",
    layout: "row",
    bordered: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: "select", options: CHOICE_CARDS_VARIANTS },
    size: { control: "inline-radio", options: CHOICE_CARDS_SIZES },
    color: { control: "select", options: CHOICE_CARDS_COLORS },
    mark: { control: "inline-radio", options: CHOICE_CARDS_MARKS },
    layout: { control: "inline-radio", options: CHOICE_CARDS_LAYOUTS },
  },
  render: show("nexa-choice-cards", { imports, inside }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = { args: { value: "team" } };
export const NextToEachOther: Story = {
  args: { columns: 3, layout: "stacked", mark: "end", value: "team" },
};
/** Two at most. Then the third one can't be chosen. */
export const MoreThanOne: Story = {
  args: { multiple: true, max: 2, value: ["start"], label: "Choose two" },
};
export const Colours: Story = {
  render: (args) => ({
    props: { ...args, list: CHOICE_CARDS_COLORS },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 16px">@for (one of list; track one) {
      <nexa-choice-cards ${bind(args, "label", "color", "value", "columns")} [label]="one" [color]="one" value="a" columns="2">
        <nexa-choice-card value="a" cardTitle="Yes" /><nexa-choice-card value="b" cardTitle="No" />
      </nexa-choice-cards> }</div>`,
  }),
};
export const WithAnError: Story = { args: { invalid: true, errorText: "Choose a plan." } };
export const MoreInsideACard: Story = {
  args: { value: "post" },
  render: show("nexa-choice-cards", {
    imports,
    inside: `<nexa-choice-card value="post" cardTitle="By post">It takes two days.</nexa-choice-card>
      <nexa-choice-card value="shop" cardTitle="Pick it up">The shop is open until six.</nexa-choice-card>`,
  }),
};
