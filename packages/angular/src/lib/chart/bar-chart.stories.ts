import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { CHART_STACKS, type BarChartOptions } from "@nexa-ui/core";
import {
  CHART_ARGS,
  CHART_ARG_TYPES,
  EUROS,
  answerSeries,
  answers,
  languages,
  moneySeries,
  months,
  type ChartStoryArgs,
} from "./chart-samples";
import { NexaBarChart } from "./charts";

type Args = BarChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Bar chart",
  args: {
    ...CHART_ARGS,
    label: "Most used languages",
    data: languages,
    x: "name",
    series: [{ key: "share", label: "Developers" }],
    stack: "none",
    showValues: true,
    grid: true,
    format: { style: "unit", unit: "percent" },
  },
  argTypes: { ...CHART_ARG_TYPES, stack: { control: "select", options: CHART_STACKS } },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaBarChart] },
    template: `<nexa-bar-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [x]="x" [series]="series" [stack]="stack" [showValues]="showValues" [grid]="grid" [format]="format" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Lying down, so there is room for long names. */
export const Default: Story = {};
/** Parts of 100%, with colours that have a meaning. */
export const Answers: Story = {
  args: {
    label: "What customers say",
    data: answers,
    x: "question",
    series: answerSeries,
    stack: "percent",
    format: undefined,
  },
};
export const Grouped: Story = {
  args: {
    label: "Money per month",
    data: months.slice(0, 4),
    x: "month",
    series: moneySeries.slice(0, 2),
    format: EUROS,
    height: 320,
  },
};
