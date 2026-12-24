import { PROGRESS_COLORS, PROGRESS_SIZES, PROGRESS_VALUE_POSITIONS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaCircularProgress, NexaProgress } from "./progress";

type Args = {
  label: string;
  value: number | null;
  max: number;
  size: (typeof PROGRESS_SIZES)[number];
  color: (typeof PROGRESS_COLORS)[number];
  striped: boolean;
  animated: boolean;
  buffer: number | null;
  showValue: boolean;
  valuePosition: (typeof PROGRESS_VALUE_POSITIONS)[number];
};

const meta: Meta<Args> = {
  title: "Components/Progress",
  args: {
    label: "Uploading",
    value: 40,
    max: 100,
    size: "md",
    color: "primary",
    striped: false,
    animated: false,
    buffer: null,
    showValue: true,
    valuePosition: "top",
  },
  argTypes: {
    size: { control: "select", options: PROGRESS_SIZES },
    color: { control: "select", options: PROGRESS_COLORS },
    valuePosition: { control: "select", options: PROGRESS_VALUE_POSITIONS },
    value: { control: { type: "range", min: 0, max: 100 } },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaProgress] },
    template: `<div style="width: 360px"><nexa-progress [label]="label" [value]="value" [max]="max" [size]="size"
      [color]="color" [striped]="striped" [animated]="animated" [buffer]="buffer" [showValue]="showValue" [valuePosition]="valuePosition" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Indeterminate: Story = { args: { value: null, label: "Loading", showValue: false } };
export const Large: Story = { args: { size: "lg" } };
export const Success: Story = { args: { color: "success", value: 100 } };
export const StripedAndAnimated: Story = { args: { striped: true, animated: true, size: "lg" } };
export const Buffer: Story = { args: { label: "Video", value: 30, buffer: 65 } };

/** The number at the end, below, or in a label that moves along with the bar. */
export const ValuePositions: Story = {
  render: (args) => ({
    props: { ...args, positions: PROGRESS_VALUE_POSITIONS },
    moduleMetadata: { imports: [NexaProgress] },
    template: `<div style="display: grid; gap: 32px; width: 360px">
      @for (position of positions; track position) {
        <nexa-progress [label]="position" [value]="value" [size]="size" [color]="color" [showValue]="showValue"
          [valuePosition]="position" />
      }
    </div>`,
  }),
};

export const Circular: Story = {
  render: () => ({
    props: { sizes: PROGRESS_SIZES },
    moduleMetadata: { imports: [NexaCircularProgress] },
    template: `<div style="display: flex; gap: 24px; align-items: center">
      @for (s of sizes; track s) {
        <nexa-circular-progress [size]="s" [value]="72" [showValue]="s === 'lg'" aria-label="Storage used" />
      }
      <nexa-circular-progress aria-label="Loading" />
      <nexa-circular-progress aria-label="Loading" size="lg" color="success" />
    </div>`,
  }),
};

/** The number, colour and range in the controls work here too. */
export const HalfCircle: Story = {
  args: { value: 72 },
  render: (args) => ({
    props: { ...args, sizes: PROGRESS_SIZES },
    moduleMetadata: { imports: [NexaCircularProgress] },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: end">
      @for (s of sizes; track s) {
        <nexa-circular-progress shape="half" [size]="s" [value]="value" [max]="max" [color]="color"
          [showValue]="showValue" aria-label="Storage used" />
      }
      <nexa-circular-progress shape="half" aria-label="Loading" />
    </div>`,
  }),
};
