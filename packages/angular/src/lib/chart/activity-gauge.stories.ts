import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { type ActivityGaugeOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, activity, type ChartStoryArgs } from "./chart-samples";
import { NexaActivityGauge } from "./charts";

type Args = ActivityGaugeOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Activity gauge",
  args: { ...CHART_ARGS, label: "Activity today", data: activity, height: 260 },
  argTypes: { ...CHART_ARG_TYPES },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaActivityGauge] },
    template: `<nexa-activity-gauge [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [centerValue]="centerValue" [centerLabel]="centerLabel" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Rings around each other, each with its own goal. */
export const Default: Story = {};
export const WithText: Story = {
  args: { centerValue: "78%", centerLabel: "of your goals", legend: "right" },
};
export const OneRing: Story = {
  args: { data: activity.slice(0, 1), centerValue: "84%", centerLabel: "Move" },
};
