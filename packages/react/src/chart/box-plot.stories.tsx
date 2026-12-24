import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_ARGS, CHART_ARG_TYPES, responseTimes } from "./chart-samples";
import { BoxPlot } from "./charts";

const meta = {
  title: "Charts/Box plot",
  component: BoxPlot,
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
} satisfies Meta<typeof BoxPlot>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Half of all values are in the box, and the line in it is the middle one. Dots are far from the rest. */
export const Default: Story = {};
