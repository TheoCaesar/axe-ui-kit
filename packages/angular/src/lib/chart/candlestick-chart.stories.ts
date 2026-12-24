import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { type CandlestickChartOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, prices, type ChartStoryArgs } from "./chart-samples";
import { NexaCandlestickChart } from "./charts";

type Args = CandlestickChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Candlestick chart",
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
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaCandlestickChart] },
    template: `<nexa-candlestick-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [showVolume]="showVolume" [grid]="grid" [format]="format" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Open boxes went up, filled ones went down. So it also works without colour. */
export const Default: Story = {};
export const WithVolume: Story = { args: { showVolume: true, height: 380 } };
