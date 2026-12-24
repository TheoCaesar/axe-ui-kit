import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { type ScatterChartOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, EUROS, homeGroups, homes, type ChartStoryArgs } from "./chart-samples";
import { NexaScatterChart } from "./charts";

type Args = ScatterChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Scatter chart",
  args: {
    ...CHART_ARGS,
    label: "Homes for sale",
    data: homes,
    groups: homeGroups,
    trendLine: false,
    xTitle: "Size in m²",
    yTitle: "Price",
    grid: true,
    format: EUROS,
    height: 340,
  },
  argTypes: { ...CHART_ARG_TYPES },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaScatterChart] },
    template: `<nexa-scatter-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [groups]="groups" [trendLine]="trendLine" [xTitle]="xTitle" [yTitle]="yTitle" [grid]="grid" [format]="format" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Each dot is a home. You don't have to point at it exactly. */
export const Default: Story = {};
export const TrendLines: Story = { args: { trendLine: true } };
/** A marker of its own for each group. */
export const Patterns: Story = { args: { patterns: true } };
