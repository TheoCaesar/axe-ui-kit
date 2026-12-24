import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { CHART_CURVES, CHART_X_SCALES, type LineChartOptions } from "@nexa-ui/core";
import {
  CHART_ARGS,
  CHART_ARG_TYPES,
  EUROS,
  days,
  moneySeries,
  months,
  readings,
  type ChartStoryArgs,
} from "./chart-samples";
import { NexaLineChart } from "./charts";

type Args = LineChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Line chart",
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
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaLineChart] },
    template: `<nexa-line-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [x]="x" [series]="series" [curve]="curve" [dots]="dots" [endLabels]="endLabels" [connectGaps]="connectGaps" [grid]="grid" [format]="format" [xScale]="xScale" [references]="references" [yTitle]="yTitle" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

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
