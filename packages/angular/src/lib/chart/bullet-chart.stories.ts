import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { type BulletChartOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, goals, type ChartStoryArgs } from "./chart-samples";
import { NexaBulletChart } from "./charts";

type Args = BulletChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Bullet chart",
  args: {
    ...CHART_ARGS,
    label: "Goals this quarter",
    data: goals,
    rangeLabels: ["Poor", "Fair", "Good"],
    showValues: true,
    height: 200,
  },
  argTypes: {
    ...CHART_ARG_TYPES,
    color: { control: "select", options: ["primary", "accent", "success", "danger", 1, 2, 3, 4, 5, 6, 7, 8] },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaBulletChart] },
    template: `<nexa-bullet-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [rangeLabels]="rangeLabels" [showValues]="showValues" [color]="color" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** The bar is the result, the line is the goal, the greys say what is good. */
export const Default: Story = {};
export const WithoutRanges: Story = {
  args: {
    data: goals.map(({ label, value, target }) => ({ label, value, target, max: 300 })),
    rangeLabels: undefined,
  },
};
