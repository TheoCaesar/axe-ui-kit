import type { Meta, StoryObj } from "@storybook/react-vite";
import { PIE_CHART_VALUES } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, traffic } from "./chart-samples";
import { DonutChart } from "./charts";

const meta = {
  title: "Charts/Donut chart",
  component: DonutChart,
  args: {
    ...CHART_ARGS,
    label: "Where visitors come from",
    data: traffic,
    showValues: "none",
    centerValue: "11,050",
    centerLabel: "Visitors",
  },
  argTypes: { ...CHART_ARG_TYPES, showValues: { control: "select", options: PIE_CHART_VALUES } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof DonutChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LegendOnTheRight: Story = { args: { legend: "right", showValues: "percent" } };
export const Patterns: Story = { args: { patterns: true } };
