import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { HEATMAP_SCALES, type HeatmapOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, busyHours, changes, type ChartStoryArgs } from "./chart-samples";
import { NexaHeatmap } from "./charts";

type Args = HeatmapOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Heatmap",
  args: { ...CHART_ARGS, label: "Busy hours", data: busyHours, scale: "sequential", showValues: false },
  argTypes: {
    ...CHART_ARG_TYPES,
    scale: { control: "select", options: HEATMAP_SCALES },
    color: { control: "select", options: ["primary", "accent", "success", "danger", 1, 2, 3, 4, 5, 6, 7, 8] },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaHeatmap] },
    template: `<nexa-heatmap [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [scale]="scale" [showValues]="showValues" [color]="color" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** The stronger the colour, the busier. Hatched is closed. The arrow keys go in all four directions. */
export const Default: Story = {};
export const WithValues: Story = { args: { showValues: true } };
/** Two colours that meet at zero. */
export const AboveAndBelow: Story = {
  args: { label: "Change in sales", data: changes, scale: "diverging", showValues: true },
};
