import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_ARGS, CHART_ARG_TYPES, EUROS, profitSteps } from "./chart-samples";
import { WaterfallChart } from "./charts";

const meta = {
  title: "Charts/Waterfall chart",
  component: WaterfallChart,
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
} satisfies Meta<typeof WaterfallChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every step starts where the one before it ended. */
export const Default: Story = {};
export const Patterns: Story = { args: { patterns: true } };
