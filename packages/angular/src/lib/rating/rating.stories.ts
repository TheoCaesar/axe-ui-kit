import { INPUT_SIZES, RATING_COLORS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NEXA_RATING } from "./rating";

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  value: number | null;
  max: number;
  size: (typeof INPUT_SIZES)[number];
  color: (typeof RATING_COLORS)[number];
  allowHalf: boolean;
  clearable: boolean;
  showLabel: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
};

const meta: Meta<Args> = {
  title: "Components/Rating",
  args: {
    label: "Your rating",
    helperText: "",
    errorText: "Give at least one star.",
    value: 3,
    max: 5,
    size: "md",
    color: "warning",
    allowHalf: false,
    clearable: false,
    showLabel: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: INPUT_SIZES },
    color: { control: "select", options: RATING_COLORS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [...NEXA_RATING] },
    template: `<nexa-rating [label]="label" [helperText]="helperText" [errorText]="errorText" [value]="value" [max]="max" [size]="size" [color]="color" [allowHalf]="allowHalf" [clearable]="clearable" [showLabel]="showLabel" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Halves: Story = { args: { allowHalf: true, value: 2.5, showLabel: true } };
export const Average: Story = { args: { label: "", readOnly: true, value: 4.3, showLabel: true } };
export const Invalid: Story = { args: { invalid: true, required: true, value: null } };
export const Disabled: Story = { args: { disabled: true } };
export const Names: Story = {
  render: () => ({
    props: { getName: (value: number) => ["Very bad", "Bad", "Fine", "Good", "Very good"][value - 1] ?? "" },
    moduleMetadata: { imports: [...NEXA_RATING] },
    template: `<nexa-rating label="Your rating" [value]="3" showLabel clearable [getLabel]="getName" />`,
  }),
};
export const Hearts: Story = {
  render: () => ({
    moduleMetadata: { imports: [...NEXA_RATING] },
    template: `<nexa-rating label="How much do you like it?" color="danger" [value]="3">
      <ng-template nexaRatingIcon let-filled="filled">{{ filled ? "♥" : "♡" }}</ng-template>
    </nexa-rating>`,
  }),
};
export const Colors: Story = {
  render: () => ({
    props: { colors: RATING_COLORS },
    moduleMetadata: { imports: [...NEXA_RATING] },
    template: `<div style="display: grid; gap: 16px">@for (color of colors; track color) {<nexa-rating [label]="color" [color]="color" [value]="3" />}</div>`,
  }),
};
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: INPUT_SIZES },
    moduleMetadata: { imports: [...NEXA_RATING] },
    template: `<div style="display: grid; gap: 16px; justify-items: start">
      @for (one of sizes; track one) {
        <nexa-rating [errorText]="errorText" [value]="value" [max]="max" [color]="color" [allowHalf]="allowHalf" [clearable]="clearable" [showLabel]="showLabel" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [size]="one" [label]="'Size ' + one" />
      }
    </div>`,
  }),
};
