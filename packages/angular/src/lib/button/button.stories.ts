import { BUTTON_SIZES, BUTTON_VARIANTS } from "@axe-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { AxeButton } from "./button";

type Args = {
  label: string;
  variant: (typeof BUTTON_VARIANTS)[number];
  size: (typeof BUTTON_SIZES)[number];
  disabled: boolean;
  loading: boolean;
};

const meta: Meta<Args> = {
  title: "Components/Button",
  args: { label: "Button", variant: "primary", size: "md", disabled: false, loading: false },
  argTypes: {
    variant: { control: "select", options: BUTTON_VARIANTS },
    size: { control: "select", options: BUTTON_SIZES },
  },
  // Stories render a real <button axeButton>, the way apps use it.
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [AxeButton] },
    template: `<button axeButton [variant]="variant" [size]="size" [disabled]="disabled" [loading]="loading">{{ label }}</button>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Danger: Story = { args: { variant: "danger" } };
export const Loading: Story = { args: { loading: true, label: "Saving" } };
export const Disabled: Story = { args: { disabled: true } };
