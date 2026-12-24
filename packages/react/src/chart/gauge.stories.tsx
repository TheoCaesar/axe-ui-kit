import type { Meta, StoryObj } from "@storybook/react-vite";
import { GAUGE_SHAPES, GAUGE_VARIANTS } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, EUROS, scoreRanges } from "./chart-samples";
import { Gauge } from "./charts";

const meta = {
  title: "Charts/Gauge",
  component: Gauge,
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
} satisfies Meta<typeof Gauge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** The colour and the name follow the value. Point at a part to see where it starts and ends. */
export const Ranges: Story = { args: { ranges: scoreRanges } };
export const Needle: Story = { args: { ranges: scoreRanges, variant: "needle", shape: "half" } };
export const HalfWithTarget: Story = { args: { shape: "half", target: 80, caption: "of 100" } };
export const Money: Story = {
  args: { label: "Budget used", value: 6400, max: 10_000, format: EUROS, caption: "Used" },
};
