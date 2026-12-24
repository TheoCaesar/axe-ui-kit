import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_ARGS, CHART_ARG_TYPES, activity } from "./chart-samples";
import { ActivityGauge } from "./charts";

const meta = {
  title: "Charts/Activity gauge",
  component: ActivityGauge,
  args: { ...CHART_ARGS, label: "Activity today", data: activity, height: 260 },
  argTypes: { ...CHART_ARG_TYPES },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ActivityGauge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Rings around each other, each with its own goal. */
export const Default: Story = {};
export const WithText: Story = {
  args: { centerValue: "78%", centerLabel: "of your goals", legend: "right" },
};
export const OneRing: Story = {
  args: { data: activity.slice(0, 1), centerValue: "84%", centerLabel: "Move" },
};
