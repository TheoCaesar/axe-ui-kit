import type { Meta, StoryObj } from "@storybook/react-vite";
import { HEATMAP_SCALES } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, busyHours, changes } from "./chart-samples";
import { Heatmap } from "./charts";

const meta = {
  title: "Charts/Heatmap",
  component: Heatmap,
  args: { ...CHART_ARGS, label: "Busy hours", data: busyHours, scale: "sequential", showValues: false },
  argTypes: {
    ...CHART_ARG_TYPES,
    scale: { control: "select", options: HEATMAP_SCALES },
    color: { control: "select", options: ["primary", "accent", "success", "danger", 1, 2, 3, 4, 5, 6, 7, 8] },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Heatmap>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The stronger the colour, the busier. Hatched is closed. The arrow keys go in all four directions. */
export const Default: Story = {};
export const WithValues: Story = { args: { showValues: true } };
/** Two colours that meet at zero. */
export const AboveAndBelow: Story = {
  args: { label: "Change in sales", data: changes, scale: "diverging", showValues: true },
};
