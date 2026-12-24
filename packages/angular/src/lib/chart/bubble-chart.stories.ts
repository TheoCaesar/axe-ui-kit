import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { type BubbleChartOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, companies, companyGroups, type ChartStoryArgs } from "./chart-samples";
import { NexaBubbleChart } from "./charts";

type Args = BubbleChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Bubble chart",
  args: {
    ...CHART_ARGS,
    label: "Companies",
    data: companies,
    groups: companyGroups,
    xTitle: "Years old",
    yTitle: "Growth in %",
    sizeTitle: "Employees",
    showLabels: true,
    maxRadius: 32,
    grid: true,
    height: 340,
  },
  argTypes: { ...CHART_ARG_TYPES },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaBubbleChart] },
    template: `<nexa-bubble-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [groups]="groups" [xTitle]="xTitle" [yTitle]="yTitle" [sizeTitle]="sizeTitle" [showLabels]="showLabels" [maxRadius]="maxRadius" [grid]="grid" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** A third number, as the size of the bubble. */
export const Default: Story = {};
export const Patterns: Story = { args: { patterns: true } };
