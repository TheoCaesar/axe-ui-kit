import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS, RATE_TICKER_VARIANTS } from "@nexa-ui/core";
import { TICKER } from "./finance-samples";
import { show } from "./finance-story";
import { NexaRateTicker } from "./rate-ticker";

const moduleMetadata = { imports: [NexaRateTicker] };
const meta: Meta = {
  title: "Finance/RateTicker",
  args: { items: TICKER },
  argTypes: {
    layout: { control: "select", options: RATE_TICKER_VARIANTS },
    variant: { control: "select", options: FINANCE_VARIANTS },
  },
  parameters: { layout: "padded" },
  render: show("nexa-rate-ticker", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

/** Point at it to stop it, or press pause. */
export const Default: Story = {};
export const Row: Story = { args: { layout: "row" } };
export const Grid: Story = { args: { layout: "grid" } };
export const PressARate: Story = {
  args: { layout: "grid" },
  render: show("nexa-rate-ticker", {
    ...moduleMetadata,
    props: () => ({ chosen: "" }),
    more: `pressable (pressed)="chosen = $event.label"`,
    after: `<p>{{ chosen ? "You chose " + chosen + "." : "Press a rate." }}</p>`,
  }),
};
