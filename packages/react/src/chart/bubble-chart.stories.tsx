import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_ARGS, CHART_ARG_TYPES, companies, companyGroups } from "./chart-samples";
import { BubbleChart } from "./charts";

const meta = {
  title: "Charts/Bubble chart",
  component: BubbleChart,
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
} satisfies Meta<typeof BubbleChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A third number, as the size of the bubble. */
export const Default: Story = {};
export const Patterns: Story = { args: { patterns: true } };
