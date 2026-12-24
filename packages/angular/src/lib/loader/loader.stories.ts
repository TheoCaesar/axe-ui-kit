import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  LOADER_COLORS,
  LOADER_SIZES,
  LOADER_VARIANTS,
  type LoaderColor,
  type LoaderSize,
  type LoaderVariant,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaLoader } from "./loader";

type Args = {
  variant: LoaderVariant;
  size: LoaderSize;
  color: LoaderColor;
  label: string;
  showLabel: boolean;
};
const moduleMetadata = { imports: [NexaButton, NexaLoader] };
const loader = `<nexa-loader [variant]="variant" [size]="size" [color]="color" [label]="label" [showLabel]="showLabel" />`;

const meta: Meta<Args> = {
  title: "Components/Loader",
  args: { variant: "dots", size: "md", color: "primary", label: "Loading", showLabel: false },
  argTypes: {
    variant: { control: "inline-radio", options: LOADER_VARIANTS },
    size: { control: "inline-radio", options: LOADER_SIZES },
    color: { control: "select", options: LOADER_COLORS },
  },
  render: (args) => ({ props: args, moduleMetadata, template: loader }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const VariantsAndSizes: Story = {
  render: (args) => ({
    props: { ...args, variants: LOADER_VARIANTS, sizes: LOADER_SIZES },
    moduleMetadata,
    template: `<div style="display: grid; gap: 24px">
      @for (v of variants; track v) {
        <div style="display: flex; gap: 32px; align-items: center">
          @for (s of sizes; track s) { <nexa-loader [variant]="v" [size]="s" [color]="color" [label]="label" [showLabel]="showLabel" /> }
        </div>
      }
    </div>`,
  }),
};
export const WithText: Story = { args: { showLabel: true, label: "Anna is typing" } };
/** "current" takes the colour of the text around it. */
export const InAButton: Story = {
  args: { size: "sm", color: "current", label: "" },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<button nexaButton>Sending ${loader}</button>`,
  }),
};
