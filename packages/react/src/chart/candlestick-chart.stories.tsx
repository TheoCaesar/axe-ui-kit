import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_ARGS, CHART_ARG_TYPES, prices } from "./chart-samples";
import { CandlestickChart } from "./charts";

const meta = {
  title: "Charts/Candlestick chart",
  component: CandlestickChart,
  args: {
    ...CHART_ARGS,
    label: "Share price",
    data: prices,
    showVolume: false,
    grid: true,
    format: { style: "currency", currency: "EUR" },
    height: 320,
  },
  argTypes: { ...CHART_ARG_TYPES },
  parameters: { layout: "padded" },
} satisfies Meta<typeof CandlestickChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Open boxes went up, filled ones went down. So it also works without colour. */
export const Default: Story = {};
export const WithVolume: Story = { args: { showVolume: true, height: 380 } };
