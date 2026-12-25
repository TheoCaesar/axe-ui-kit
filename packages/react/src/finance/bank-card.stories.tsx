import { BANK_CARD_SIZES, BANK_CARD_STYLES, CARD_NETWORKS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Switch } from "../switch/switch";
import { BankCard } from "./bank-card";
import { TEST_CARD } from "./finance-samples";

const meta = {
  title: "Finance/BankCard",
  component: BankCard,
  args: {
    bank: "Nexa Bank",
    kind: "Debit",
    holder: "Ada Lovelace",
    number: TEST_CARD,
    expiry: "0528",
    flippable: true,
    revealable: true,
  },
  argTypes: {
    design: { control: "select", options: BANK_CARD_STYLES },
    size: { control: "select", options: BANK_CARD_SIZES },
    network: { control: "select", options: CARD_NETWORKS },
    color: { control: "color" },
    secondaryColor: { control: "color" },
  },
} satisfies Meta<typeof BankCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Press the button in the corner to turn it around. */
export const Default: Story = {};
export const Designs: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
      {BANK_CARD_STYLES.map((design) => (
        <BankCard key={design} {...args} design={design} bank={design} flippable={false} />
      ))}
    </div>
  ),
};
export const Sizes: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <BankCard key={size} {...args} size={size} />
      ))}
    </div>
  ),
};
/** The text becomes black or white by itself. Pick another colour in the controls. */
export const YourOwnColour: Story = { args: { color: "#0f766e", design: "waves" } };
/** The second colour is for the other parts of a design. */
export const TwoColours: Story = {
  ...Designs,
  args: { color: "#0f3d3e", secondaryColor: "#f4b942" },
};
export const Back: Story = { args: { defaultFlipped: true } };
export const Freeze: Story = {
  render: function Render(args) {
    const [frozen, setFrozen] = useState(true);
    return (
      <div style={{ display: "grid", gap: 16 }}>
        <BankCard {...args} frozen={frozen} />
        <Switch checked={frozen} onCheckedChange={setFrozen}>
          Freeze this card
        </Switch>
      </div>
    );
  },
};
/** Point at the number, and press the eye. */
export const ShowTheWholeNumber: Story = {};
/** With a switch of your own, outside the card. */
export const ShowTheNumberFromOutside: Story = {
  render: function Render(args) {
    const [revealed, setRevealed] = useState(false);
    return (
      <div style={{ display: "grid", gap: 16 }}>
        <BankCard {...args} revealable={false} revealed={revealed} />
        <Switch checked={revealed} onCheckedChange={setRevealed}>
          Show the number
        </Switch>
      </div>
    );
  },
};
