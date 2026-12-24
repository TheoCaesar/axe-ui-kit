import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_ARGS, CHART_ARG_TYPES, EUROS, homeGroups, homes } from "./chart-samples";
import { ScatterChart } from "./charts";

const meta = {
  title: "Charts/Scatter chart",
  component: ScatterChart,
  args: {
    ...CHART_ARGS,
    label: "Homes for sale",
    data: homes,
    groups: homeGroups,
    trendLine: false,
    xTitle: "Size in m²",
    yTitle: "Price",
    grid: true,
    format: EUROS,
    height: 340,
  },
  argTypes: { ...CHART_ARG_TYPES },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ScatterChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each dot is a home. You don't have to point at it exactly. */
export const Default: Story = {};
export const TrendLines: Story = { args: { trendLine: true } };
/** A marker of its own for each group. */
export const Patterns: Story = { args: { patterns: true } };
