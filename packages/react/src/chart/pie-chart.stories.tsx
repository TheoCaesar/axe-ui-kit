import type { Meta, StoryObj } from "@storybook/react-vite";
import { PIE_CHART_VALUES } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, countries, traffic } from "./chart-samples";
import { PieChart } from "./charts";

const meta = {
  title: "Charts/Pie chart",
  component: PieChart,
  args: { ...CHART_ARGS, label: "Where visitors come from", data: traffic, showValues: "percent" },
  argTypes: { ...CHART_ARG_TYPES, showValues: { control: "select", options: PIE_CHART_VALUES } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof PieChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press a name in the legend to leave it out: the shares are calculated again. */
export const Default: Story = {};
/** The smallest ones become one slice. Its details say what is in it. */
export const ManySlices: Story = {
  args: { label: "Orders per country", data: countries, maxSlices: 5, legend: "right" },
};
export const Names: Story = { args: { showValues: "label", legend: "none", height: 320 } };
export const Patterns: Story = { args: { patterns: true } };
