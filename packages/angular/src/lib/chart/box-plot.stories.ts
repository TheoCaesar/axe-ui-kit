import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { type BoxPlotOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, responseTimes, type ChartStoryArgs } from "./chart-samples";
import { NexaBoxPlot } from "./charts";

type Args = BoxPlotOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Box plot",
  args: {
    ...CHART_ARGS,
    label: "Response times",
    data: responseTimes,
    showOutliers: true,
    grid: true,
    format: { style: "unit", unit: "millisecond" },
  },
  argTypes: {
    ...CHART_ARG_TYPES,
    color: { control: "select", options: ["primary", "accent", "success", "danger", 1, 2, 3, 4, 5, 6, 7, 8] },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaBoxPlot] },
    template: `<nexa-box-plot [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [showOutliers]="showOutliers" [grid]="grid" [format]="format" [color]="color" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Half of all values are in the box, and the line in it is the middle one. Dots are far from the rest. */
export const Default: Story = {};
