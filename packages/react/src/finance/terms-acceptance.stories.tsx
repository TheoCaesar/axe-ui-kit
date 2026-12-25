import { FINANCE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Alert } from "../alert/alert";
import { TermsAcceptance } from "./terms-acceptance";

const TEXT = Array.from({ length: 6 }, (_, i) => (
  <p key={i}>
    <strong>{i + 1}. An example.</strong> This is not a real agreement. It is only here so that there is
    something to scroll through, as in the terms of a bank account. Your own text goes here, with headings,
    lists and links.
  </p>
));
const meta = {
  title: "Finance/TermsAcceptance",
  component: TermsAcceptance,
  args: { version: "Version 4, 1 December 2026", children: TEXT, onAccept: () => {} },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS }, children: { control: false } },
  parameters: { layout: "padded" },
  render: function Render(args) {
    const [answer, setAnswer] = useState("");
    return (
      <div style={{ display: "grid", gap: 16, maxWidth: 560 }}>
        <TermsAcceptance
          {...args}
          onAccept={() => setAnswer("You accepted the terms.")}
          onDecline={() => setAnswer("You declined the terms.")}
        />
        {answer && <Alert>{answer}</Alert>}
      </div>
    );
  },
} satisfies Meta<typeof TermsAcceptance>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Scroll to the end first. */
export const Default: Story = {};
export const OnlyTheButton: Story = { args: { hideCheckbox: true } };
export const WithoutScrolling: Story = { args: { skipReading: true } };
