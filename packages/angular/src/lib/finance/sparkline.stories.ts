import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { SPARKLINE_COLORS, SPARKLINE_VARIANTS } from "@nexa-ui/core";
import { show } from "./finance-story";
import { NexaSparkline } from "./sparkline";

const DATA = [12, 14, 11, 16, 15, 19, 17, 22];

const moduleMetadata = { imports: [NexaSparkline] };
const meta: Meta = {
  title: "Finance/Sparkline",
  args: { data: DATA, label: "Balance this week" },
  argTypes: {
    variant: { control: "select", options: SPARKLINE_VARIANTS },
    color: { control: "color", description: `A CSS colour, or ${SPARKLINE_COLORS.join(", ")}` },
  },
  render: show("nexa-sparkline", { ...moduleMetadata, more: `style="width: 160px; height: 48px"` }),
};
export default meta;
type Story = StoryObj;

/** Green, because it went up. */
export const Default: Story = {};
export const WentDown: Story = { args: { data: [...DATA].reverse() } };
export const Area: Story = { args: { variant: "area", dot: true } };
export const Bars: Story = { args: { variant: "bars", color: "primary", data: [4, 7, -2, 5, -4, 8, 6] } };
export const WithABaseline: Story = { args: { baseline: 15, color: "primary" } };
export const YourOwnColour: Story = { args: { color: "#7c3aed", variant: "area" } };
