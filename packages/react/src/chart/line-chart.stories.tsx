import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_CURVES, CHART_X_SCALES } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, EUROS, days, moneySeries, months, readings } from "./chart-samples";
import { LineChart } from "./charts";

const meta = {
  title: "Charts/Line chart",
  component: LineChart,
  args: {
    ...CHART_ARGS,
    label: "Money per month",
    data: months,
    x: "month",
    series: moneySeries,
    curve: "linear",
    dots: false,
    endLabels: false,
    connectGaps: false,
    grid: true,
    format: EUROS,
  },
  argTypes: {
    ...CHART_ARG_TYPES,
    curve: { control: "select", options: CHART_CURVES },
    xScale: { control: "select", options: CHART_X_SCALES },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof LineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Move over it, tap it, or press Tab and then the arrow keys. Press a name in the legend to hide that line. */
export const Default: Story = {};
export const Smooth: Story = { args: { curve: "smooth", dots: true } };
/** For something that stays the same until it changes, such as a price. */
export const Steps: Story = { args: { curve: "step", series: moneySeries.slice(1, 2) } };
/** 112 days, with months under the axis. One line needs no legend. */
export const EveryDay: Story = {
  args: {
    label: "Orders per day",
    data: days,
    x: "date",
    xScale: "time",
    series: [{ key: "orders", label: "Orders" }],
    format: undefined,
  },
};
/** A line across the chart, and the last value next to each line. */
export const Target: Story = {
  args: {
    references: [{ value: 55_000, label: "Target" }],
    series: moneySeries.slice(0, 2),
    endLabels: true,
  },
};
/** A gap stays a gap. Turn on `connectGaps` to draw through it. */
export const MissingValues: Story = {
  args: {
    label: "Temperature",
    data: readings,
    x: "time",
    series: [{ key: "temperature", label: "Temperature" }],
    format: { style: "unit", unit: "celsius" },
    yTitle: "Temperature",
  },
};
/** Dashes and other markers, so nobody has to go by colour alone. */
export const Patterns: Story = { args: { patterns: true, dots: true } };
/** The button at the top shows the same values as a table. */
export const WithTable: Story = { args: { tableButton: true, bordered: true } };
export const NoData: Story = { args: { data: [] } };
