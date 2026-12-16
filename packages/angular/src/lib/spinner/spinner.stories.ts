import { SPINNER_COLORS, SPINNER_SIZES, SPINNER_SPEEDS, SPINNER_THICKNESSES } from "@axe-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { AxeSpinner } from "./spinner";

type Args = {
  size: (typeof SPINNER_SIZES)[number];
  color: (typeof SPINNER_COLORS)[number];
  thickness: (typeof SPINNER_THICKNESSES)[number];
  speed: (typeof SPINNER_SPEEDS)[number];
  label: string;
};

const meta: Meta<Args> = {
  title: "Components/Spinner",
  args: { size: "md", color: "primary", thickness: "regular", speed: "normal", label: "Loading" },
  argTypes: {
    size: { control: "select", options: SPINNER_SIZES },
    color: { control: "select", options: SPINNER_COLORS },
    thickness: { control: "inline-radio", options: SPINNER_THICKNESSES },
    speed: { control: "inline-radio", options: SPINNER_SPEEDS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [AxeSpinner] },
    template: `<axe-spinner [size]="size" [color]="color" [thickness]="thickness" [speed]="speed" [label]="label" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Sizes: Story = {
  render: () => ({
    props: { sizes: SPINNER_SIZES },
    moduleMetadata: { imports: [AxeSpinner] },
    template: `<div style="display: flex; gap: 16px; align-items: center">
      @for (s of sizes; track s) { <axe-spinner [size]="s" /> }
    </div>`,
  }),
};
export const Colors: Story = {
  render: () => ({
    props: { colors: SPINNER_COLORS },
    moduleMetadata: { imports: [AxeSpinner] },
    template: `<div style="display: flex; gap: 16px; align-items: center">
      @for (c of colors; track c) { <axe-spinner [color]="c" /> }
    </div>`,
  }),
};
export const Thick: Story = { args: { thickness: "thick", size: "xl" } };
export const Slow: Story = { args: { speed: "slow" } };
