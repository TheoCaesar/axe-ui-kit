import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { GAUGE_SHAPES, GAUGE_VARIANTS, type GaugeOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, EUROS, scoreRanges, type ChartStoryArgs } from "./chart-samples";
import { NexaGauge } from "./charts";

type Args = GaugeOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Gauge",
  args: {
    ...CHART_ARGS,
    label: "Page speed",
    value: 72,
    min: 0,
    max: 100,
    shape: "arc",
    variant: "bar",
    showLimits: true,
    height: 220,
  },
  argTypes: {
    ...CHART_ARG_TYPES,
    shape: { control: "select", options: GAUGE_SHAPES },
    variant: { control: "select", options: GAUGE_VARIANTS },
    color: { control: "select", options: ["primary", "accent", "success", "danger", 1, 2, 3, 4, 5, 6, 7, 8] },
    value: { control: { type: "range", min: 0, max: 100 } },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaGauge] },
    template: `<nexa-gauge [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [value]="value" [min]="min" [max]="max" [shape]="shape" [variant]="variant" [showLimits]="showLimits" [ranges]="ranges" [target]="target" [caption]="caption" [format]="format" [color]="color" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
/** The colour and the name follow the value. Point at a part to see where it starts and ends. */
export const Ranges: Story = { args: { ranges: scoreRanges } };
export const Needle: Story = { args: { ranges: scoreRanges, variant: "needle", shape: "half" } };
export const HalfWithTarget: Story = { args: { shape: "half", target: 80, caption: "of 100" } };
export const Money: Story = {
  args: { label: "Budget used", value: 6400, max: 10_000, format: EUROS, caption: "Used" },
};
