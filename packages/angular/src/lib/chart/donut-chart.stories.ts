import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { PIE_CHART_VALUES, type DonutChartOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, traffic, type ChartStoryArgs } from "./chart-samples";
import { NexaDonutChart } from "./charts";

type Args = DonutChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Donut chart",
  args: {
    ...CHART_ARGS,
    label: "Where visitors come from",
    data: traffic,
    showValues: "none",
    centerValue: "11,050",
    centerLabel: "Visitors",
  },
  argTypes: { ...CHART_ARG_TYPES, showValues: { control: "select", options: PIE_CHART_VALUES } },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaDonutChart] },
    template: `<nexa-donut-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [showValues]="showValues" [centerValue]="centerValue" [centerLabel]="centerLabel" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const LegendOnTheRight: Story = { args: { legend: "right", showValues: "percent" } };
export const Patterns: Story = { args: { patterns: true } };
