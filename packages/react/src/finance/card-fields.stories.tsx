import type { Meta, StoryObj } from "@storybook/react-vite";
import { EMPTY_CARD } from "@nexa-ui/core";
import { useState } from "react";
import { Button } from "../button/button";
import { BankCard } from "./bank-card";
import { CardFields } from "./card-fields";
import { TEST_CARD } from "./finance-samples";

const meta = {
  title: "Finance/CardFields",
  component: CardFields,
  args: {},
  decorators: [(Story) => <div style={{ width: "min(340px, 100vw - 2rem)" }}>{Story()}</div>],
} satisfies Meta<typeof CardFields>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Try the test number 4242 4242 4242 4242. */
export const Default: Story = {};
export const WithName: Story = { args: { showName: true } };
export const OnACard: Story = {
  render: function Render(args) {
    const [card, setCard] = useState({ ...EMPTY_CARD, number: TEST_CARD, name: "Ada Lovelace" });
    return (
      <div style={{ display: "grid", gap: 20, justifyItems: "center" }}>
        <BankCard
          bank="Nexa Bank"
          design="aurora"
          revealed
          number={card.number}
          expiry={card.expiry}
          holder={card.name}
        />
        <CardFields {...args} showName value={card} onValueChange={setCard} />
      </div>
    );
  },
};
export const PressPay: Story = {
  render: function Render(args) {
    const [pressed, setPressed] = useState(false);
    const [valid, setValid] = useState(false);
    return (
      <div style={{ display: "grid", gap: 16 }}>
        <CardFields {...args} showErrors={pressed} onValueChange={(_, state) => setValid(state.valid)} />
        <Button onClick={() => setPressed(true)}>{pressed && valid ? "This card is fine" : "Pay €25"}</Button>
      </div>
    );
  },
};
