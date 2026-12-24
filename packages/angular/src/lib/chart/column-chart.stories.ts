import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { CHART_STACKS, type BarChartOptions } from "@nexa-ui/core";
import {
  CHART_ARGS,
  CHART_ARG_TYPES,
  EUROS,
  growth,
  moneySeries,
  months,
  visitorSeries,
  visitors,
  type ChartStoryArgs,
} from "./chart-samples";
import { NexaColumnChart } from "./charts";

type Args = BarChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Column chart",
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
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaColumnChart] },
    template: `<nexa-column-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [x]="x" [series]="series" [stack]="stack" [showValues]="showValues" [grid]="grid" [format]="format" [yTitle]="yTitle" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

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
