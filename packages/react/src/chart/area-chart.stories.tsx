import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_CURVES, CHART_STACKS } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, days, visitorSeries, visitors } from "./chart-samples";
import { AreaChart } from "./charts";

const meta = {
  title: "Charts/Area chart",
  component: AreaChart,
  args: {
    ...CHART_ARGS,
    label: "Visitors per day",
    data: visitors,
    x: "day",
    series: visitorSeries,
    stack: "stacked",
    curve: "linear",
    dots: false,
    grid: true,
  },
  argTypes: {
    ...CHART_ARG_TYPES,
    stack: { control: "select", options: CHART_STACKS },
    curve: { control: "select", options: CHART_CURVES },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof AreaChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Stacked: the top is the sum of all. */
export const Default: Story = {};
/** Every day is 100%, so you see how the mix changes. */
export const PartsOfTheWhole: Story = { args: { stack: "percent" } };
export const OneArea: Story = {
  args: {
    label: "Orders per day",
    data: days,
    x: "date",
    xScale: "time",
    series: [{ key: "orders", label: "Orders" }],
    stack: "none",
  },
};
/** Not stacked: each one starts at zero. */
export const Overlapping: Story = {
  args: { stack: "none", series: visitorSeries.slice(0, 2), curve: "smooth" },
};
export const Patterns: Story = { args: { patterns: true } };
