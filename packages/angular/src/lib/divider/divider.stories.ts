import {
  DIVIDER_INSETS,
  DIVIDER_LABEL_POSITIONS,
  DIVIDER_ORIENTATIONS,
  DIVIDER_SIZES,
  DIVIDER_SPACINGS,
  DIVIDER_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaDivider } from "./divider";

type Args = {
  label: string;
  orientation: (typeof DIVIDER_ORIENTATIONS)[number];
  variant: (typeof DIVIDER_VARIANTS)[number];
  size: (typeof DIVIDER_SIZES)[number];
  spacing: (typeof DIVIDER_SPACINGS)[number];
  inset: (typeof DIVIDER_INSETS)[number];
  labelPosition: (typeof DIVIDER_LABEL_POSITIONS)[number];
};

const imports = [NexaDivider];

const meta: Meta<Args> = {
  title: "Components/Divider",
  args: {
    label: "",
    orientation: "horizontal",
    variant: "solid",
    size: "sm",
    spacing: "none",
    inset: "none",
    labelPosition: "center",
  },
  argTypes: {
    orientation: { control: "select", options: DIVIDER_ORIENTATIONS },
    variant: { control: "select", options: DIVIDER_VARIANTS },
    size: { control: "select", options: DIVIDER_SIZES },
    spacing: { control: "select", options: DIVIDER_SPACINGS },
    inset: { control: "select", options: DIVIDER_INSETS },
    labelPosition: { control: "select", options: DIVIDER_LABEL_POSITIONS },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<nexa-divider [label]="label" [orientation]="orientation" [variant]="variant" [size]="size"
      [spacing]="spacing" [inset]="inset" [labelPosition]="labelPosition" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Matrix: Story = {
  render: () => ({
    props: { variants: DIVIDER_VARIANTS, sizes: DIVIDER_SIZES },
    moduleMetadata: { imports },
    template: `@for (v of variants; track v) {
      @for (s of sizes; track s) {
        <nexa-divider [variant]="v" [size]="s" spacing="md" [label]="v + ' · ' + s" />
      }
    }`,
  }),
};
export const WithLabel: Story = {
  render: () => ({
    props: { positions: DIVIDER_LABEL_POSITIONS },
    moduleMetadata: { imports },
    template: `@for (p of positions; track p) {
      <nexa-divider [labelPosition]="p" spacing="md" [label]="p" />
    }`,
  }),
};
export const Inset: Story = {
  render: () => ({
    props: { insets: DIVIDER_INSETS },
    moduleMetadata: { imports },
    template: `<div style="border: 1px solid var(--nexa-color-border)">
      @for (i of insets; track i) {
        <p style="margin: 12px">{{ i }}</p>
        <nexa-divider [inset]="i" />
      }
    </div>`,
  }),
};
export const Vertical: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="display: flex; height: 80px">
      <span>One</span>
      <nexa-divider orientation="vertical" spacing="md" />
      <span>Two</span>
      <nexa-divider orientation="vertical" spacing="md" label="or" />
      <span>Three</span>
    </div>`,
  }),
};
