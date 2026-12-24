import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { PIE_CHART_VALUES, type PieChartOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, countries, traffic, type ChartStoryArgs } from "./chart-samples";
import { NexaPieChart } from "./charts";

type Args = PieChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Pie chart",
  args: { ...CHART_ARGS, label: "Where visitors come from", data: traffic, showValues: "percent" },
  argTypes: { ...CHART_ARG_TYPES, showValues: { control: "select", options: PIE_CHART_VALUES } },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaPieChart] },
    template: `<nexa-pie-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [showValues]="showValues" [maxSlices]="maxSlices" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Press a name in the legend to leave it out: the shares are calculated again. */
export const Default: Story = {};
/** The smallest ones become one slice. Its details say what is in it. */
export const ManySlices: Story = {
  args: { label: "Orders per country", data: countries, maxSlices: 5, legend: "right" },
};
export const Names: Story = { args: { showValues: "label", legend: "none", height: 320 } };
export const Patterns: Story = { args: { patterns: true } };
