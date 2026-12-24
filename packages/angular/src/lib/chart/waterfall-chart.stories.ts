import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { type WaterfallChartOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, EUROS, profitSteps, type ChartStoryArgs } from "./chart-samples";
import { NexaWaterfallChart } from "./charts";

type Args = WaterfallChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Waterfall chart",
  args: {
    ...CHART_ARGS,
    label: "From income to profit",
    data: profitSteps,
    showValues: true,
    goodWhen: "up",
    grid: true,
    format: EUROS,
  },
  argTypes: { ...CHART_ARG_TYPES, goodWhen: { control: "select", options: ["up", "down"] } },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaWaterfallChart] },
    template: `<nexa-waterfall-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [showValues]="showValues" [goodWhen]="goodWhen" [grid]="grid" [format]="format" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Every step starts where the one before it ended. */
export const Default: Story = {};
export const Patterns: Story = { args: { patterns: true } };
