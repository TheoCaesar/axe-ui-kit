import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { CHART_CURVES, CHART_STACKS, type AreaChartOptions } from "@nexa-ui/core";
import {
  CHART_ARGS,
  CHART_ARG_TYPES,
  days,
  visitorSeries,
  visitors,
  type ChartStoryArgs,
} from "./chart-samples";
import { NexaAreaChart } from "./charts";

type Args = AreaChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Area chart",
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
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaAreaChart] },
    template: `<nexa-area-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [x]="x" [series]="series" [stack]="stack" [curve]="curve" [dots]="dots" [grid]="grid" [xScale]="xScale" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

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
