import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { BUTTON_SIZES, BUTTON_VARIANTS, type ButtonSize, type ButtonVariant } from "@nexa-ui/core";
import { NexaCopyButton } from "./copy-button";

type Args = {
  copyValue: string | (() => string);
  copyLabel: string;
  variant: ButtonVariant;
  size: ButtonSize;
  iconOnly: boolean;
  timeout: number;
};
const button = `<button nexaCopyButton [copyValue]="copyValue" [labels]="{ copy: copyLabel }" [variant]="variant"
  [size]="size" [iconOnly]="iconOnly" [timeout]="timeout"></button>`;

const meta: Meta<Args> = {
  title: "Components/Copy button",
  args: {
    copyValue: "pnpm add @nexa-ui/angular",
    copyLabel: "Copy",
    variant: "secondary",
    size: "md",
    iconOnly: false,
    timeout: 2000,
  },
  argTypes: {
    variant: { control: "inline-radio", options: BUTTON_VARIANTS },
    size: { control: "inline-radio", options: BUTTON_SIZES },
  },
  render: (args) => ({ props: args, moduleMetadata: { imports: [NexaCopyButton] }, template: button }),
};

export default meta;
type Story = StoryObj<Args>;

export const IconAndText: Story = {};
/** The name for screen readers stays: "Copy the link". */
export const IconOnly: Story = { args: { iconOnly: true, copyLabel: "Copy the link" } };
export const NextToCode: Story = {
  args: { iconOnly: true, size: "sm", variant: "ghost" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaCopyButton] },
    template: `<div style="display: flex; gap: 16px; align-items: center; padding: 6px 6px 6px 16px; border-radius: var(--nexa-radius-md); background: var(--nexa-color-panel)">
      <code>pnpm add &#64;nexa-ui/angular</code>
      ${button}
    </div>`,
  }),
};
/** A function runs when the button is pressed, so you always copy the latest. */
export const TextMadeWhenPressed: Story = {
  args: { copyValue: () => new Date().toLocaleTimeString(), copyLabel: "Copy the time" },
};
