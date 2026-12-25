import { SPARKLINE_COLORS, SPARKLINE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sparkline } from "./sparkline";

const DATA = [12, 14, 11, 16, 15, 19, 17, 22];
const meta = {
  title: "Finance/Sparkline",
  component: Sparkline,
  args: { data: DATA, label: "Balance this week", style: { width: 160, height: 48 } },
  argTypes: {
    variant: { control: "select", options: SPARKLINE_VARIANTS },
    color: { control: "color", description: `A CSS colour, or ${SPARKLINE_COLORS.join(", ")}` },
  },
} satisfies Meta<typeof Sparkline>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Green, because it went up. */
export const Default: Story = {};
export const WentDown: Story = { args: { data: [...DATA].reverse() } };
export const Area: Story = { args: { variant: "area", dot: true } };
export const Bars: Story = { args: { variant: "bars", color: "primary", data: [4, 7, -2, 5, -4, 8, 6] } };
export const WithABaseline: Story = { args: { baseline: 15, color: "primary" } };
export const YourOwnColour: Story = { args: { color: "#7c3aed", variant: "area" } };
