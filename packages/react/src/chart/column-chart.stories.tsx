import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_STACKS } from "@nexa-ui/core";
import {
  CHART_ARGS,
  CHART_ARG_TYPES,
  EUROS,
  growth,
  moneySeries,
  months,
  visitorSeries,
  visitors,
} from "./chart-samples";
import { ColumnChart } from "./charts";

const meta = {
  title: "Charts/Column chart",
  component: ColumnChart,
  args: {
    ...CHART_ARGS,
    label: "Money per month",
    data: months,
    x: "month",
    series: moneySeries.slice(0, 2),
    stack: "none",
    showValues: false,
    grid: true,
    format: EUROS,
  },
  argTypes: { ...CHART_ARG_TYPES, stack: { control: "select", options: CHART_STACKS } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ColumnChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Grouped: the bars of a month stand next to each other. */
export const Default: Story = {};
/** The details also have the total. */
export const Stacked: Story = {
  args: {
    label: "Visitors per day",
    data: visitors,
    x: "day",
    series: visitorSeries,
    stack: "stacked",
    format: undefined,
  },
};
export const PartsOfTheWhole: Story = {
  args: {
    label: "Visitors per day",
    data: visitors,
    x: "day",
    series: visitorSeries,
    stack: "percent",
    format: undefined,
  },
};
export const WithValues: Story = { args: { series: moneySeries.slice(0, 1), showValues: true } };
export const BelowZero: Story = {
  args: {
    label: "Growth per quarter",
    data: growth,
    x: "quarter",
    series: [{ key: "change", label: "Change" }],
    showValues: true,
    format: { minimumFractionDigits: 1 },
    yTitle: "Percent",
  },
};
export const Patterns: Story = { args: { patterns: true, series: moneySeries } };
