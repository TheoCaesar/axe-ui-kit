import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_ARGS, CHART_ARG_TYPES, goals } from "./chart-samples";
import { BulletChart } from "./charts";

const meta = {
  title: "Charts/Bullet chart",
  component: BulletChart,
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
} satisfies Meta<typeof BulletChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The bar is the result, the line is the goal, the greys say what is good. */
export const Default: Story = {};
export const WithoutRanges: Story = {
  args: {
    data: goals.map(({ label, value, target }) => ({ label, value, target, max: 300 })),
    rangeLabels: undefined,
  },
};
