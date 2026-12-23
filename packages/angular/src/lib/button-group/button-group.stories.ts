import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  BUTTON_GROUP_ORIENTATIONS,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  type ButtonGroupOptions,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_MENU } from "../menu/menu";
import { NexaPathIcon } from "../utils/icon";
import { NEXA_BUTTON_GROUP } from "./button-group";

const imports = [NexaButton, NEXA_BUTTON_GROUP, NEXA_MENU, NexaPathIcon];
const buttons = `
  <button nexaButton>Edit</button>
  <button nexaButton>Copy</button>
  <button nexaButton>Share</button>`;
const inputs = `[variant]="variant" [size]="size" [orientation]="orientation" [attached]="attached"
  [fullWidth]="fullWidth" [disabled]="disabled"`;

const meta: Meta<ButtonGroupOptions> = {
  title: "Components/Button Group",
  args: {
    variant: "secondary",
    size: "md",
    orientation: "horizontal",
    attached: true,
    fullWidth: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: BUTTON_VARIANTS },
    size: { control: "inline-radio", options: BUTTON_SIZES },
    orientation: { control: "inline-radio", options: BUTTON_GROUP_ORIENTATIONS },
  },
  render: (args) => ({
    moduleMetadata: { imports },
    props: args,
    template: `<nexa-button-group aria-label="Document" ${inputs}>${buttons}</nexa-button-group>`,
  }),
};

export default meta;
type Story = StoryObj<ButtonGroupOptions>;

export const Basic: Story = {};
export const Vertical: Story = { args: { orientation: "vertical" } };
export const WithSpace: Story = { args: { attached: false } };
export const FullWidth: Story = { args: { fullWidth: true }, parameters: { layout: "padded" } };
export const Disabled: Story = { args: { disabled: true } };

export const Looks: Story = {
  render: () => ({
    moduleMetadata: { imports },
    props: { variants: BUTTON_VARIANTS, sizes: BUTTON_SIZES },
    template: `
      <div style="display: grid; gap: 16px; justify-items: start">
        @for (variant of variants; track variant) {
          <nexa-button-group aria-label="Document" [variant]="variant">${buttons}</nexa-button-group>
        }
        @for (size of sizes; track size) {
          <nexa-button-group aria-label="Document" variant="ghost" [size]="size">${buttons}</nexa-button-group>
        }
      </div>`,
  }),
};

/** The main action, and a menu with the others. */
export const SplitButton: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <nexa-button-group aria-label="Save">
        <button nexaButton>Save</button>
        <button nexaButton iconOnly aria-label="More ways to save" [nexaMenuTrigger]="more">
          <svg nexaPathIcon d="m6 9 6 6 6-6" />
        </button>
        <nexa-menu #more placement="bottom-end">
          <button nexaMenuItem>Save as a copy</button>
          <button nexaMenuItem>Save as a template</button>
        </nexa-menu>
      </nexa-button-group>`,
  }),
};

export const WithText: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <nexa-button-group aria-label="Zoom" variant="ghost">
        <button nexaButton iconOnly aria-label="Zoom out"><svg nexaPathIcon d="M5 12h14" /></button>
        <span nexaButtonGroupText>100%</span>
        <button nexaButton iconOnly aria-label="Zoom in"><svg nexaPathIcon d="M12 5v14M5 12h14" /></button>
      </nexa-button-group>`,
  }),
};

export const RightToLeft: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div dir="rtl"><nexa-button-group variant="secondary">${buttons}</nexa-button-group></div>`,
  }),
};
