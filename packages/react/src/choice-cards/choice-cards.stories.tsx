import {
  CHOICE_CARDS_COLORS,
  CHOICE_CARDS_LAYOUTS,
  CHOICE_CARDS_MARKS,
  CHOICE_CARDS_SIZES,
  CHOICE_CARDS_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../badge/badge";
import { ChoiceCard, ChoiceCards } from "./choice-cards";

const plans = [
  <ChoiceCard key="a" value="start" title="Start" description="For yourself" end="€ 0" />,
  <ChoiceCard
    key="b"
    value="team"
    title="Team"
    description="Up to 20 people"
    end={<Badge color="success">Popular</Badge>}
  />,
  <ChoiceCard key="c" value="big" title="Company" description="With your own server" end="€ 99" />,
];
const meta = {
  title: "Components/ChoiceCards",
  parameters: { layout: "padded" },
  component: ChoiceCards,
  args: {
    label: "Plan",
    variant: "filled",
    size: "md",
    color: "primary",
    mark: "start",
    layout: "row",
    bordered: false,
    disabled: false,
    children: plans,
  },
  argTypes: {
    variant: { control: "select", options: CHOICE_CARDS_VARIANTS },
    size: { control: "inline-radio", options: CHOICE_CARDS_SIZES },
    color: { control: "select", options: CHOICE_CARDS_COLORS },
    mark: { control: "inline-radio", options: CHOICE_CARDS_MARKS },
    layout: { control: "inline-radio", options: CHOICE_CARDS_LAYOUTS },
    children: { control: false },
  },
} satisfies Meta<typeof ChoiceCards>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { defaultValue: "team" } };
export const NextToEachOther: Story = {
  args: { columns: 3, layout: "stacked", mark: "end", defaultValue: "team" },
};
/** Two at most. Then the third one can't be chosen. */
export const MoreThanOne: Story = {
  args: { multiple: true, max: 2, defaultValue: ["start"], label: "Choose two" },
};
export const Colours: Story = {
  render: ({ size, variant, mark, layout, bordered, disabled }) => (
    <div style={{ display: "grid", gap: 16 }}>
      {CHOICE_CARDS_COLORS.map((color) => (
        <ChoiceCards
          key={color}
          {...{ size, variant, mark, layout, bordered, disabled }}
          label={color}
          color={color}
          defaultValue="a"
          columns={2}
        >
          <ChoiceCard value="a" title="Yes" />
          <ChoiceCard value="b" title="No" />
        </ChoiceCards>
      ))}
    </div>
  ),
};
export const WithAnError: Story = { args: { invalid: true, errorText: "Choose a plan." } };
export const MoreInsideACard: Story = {
  args: {
    defaultValue: "post",
    children: [
      <ChoiceCard key="a" value="post" title="By post">
        It takes two days.
      </ChoiceCard>,
      <ChoiceCard key="b" value="shop" title="Pick it up">
        The shop is open until six.
      </ChoiceCard>,
    ],
  },
};
