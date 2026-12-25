import { INPUT_SIZES, INPUT_VARIANTS, TAGS_POSITIONS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaTagsInput } from "./tags-input";

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  placeholder: string;
  value: readonly string[];
  max: number | undefined;
  variant: (typeof INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  fullWidth: boolean;
  clearable: boolean;
  tagsPosition: (typeof TAGS_POSITIONS)[number];
  addOnBlur: boolean;
  allowDuplicates: boolean;
};

const meta: Meta<Args> = {
  title: "Components/TagsInput",
  args: {
    label: "Skills",
    helperText: "Press Enter or type a comma after each one.",
    errorText: "Add at least one skill.",
    placeholder: "Add a skill",
    value: ["React", "Angular"],
    max: undefined,
    variant: "outline",
    size: "md",
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
    clearable: false,
    tagsPosition: "inside",
    addOnBlur: false,
    allowDuplicates: false,
  },
  argTypes: {
    tagsPosition: { control: "inline-radio", options: TAGS_POSITIONS },
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaTagsInput] },
    template: `<nexa-tags-input [label]="label" [helperText]="helperText" [errorText]="errorText" [placeholder]="placeholder" [value]="value" [max]="max" [variant]="variant" [size]="size" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [clearable]="clearable" [tagsPosition]="tagsPosition" [addOnBlur]="addOnBlur" [allowDuplicates]="allowDuplicates" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
/** The field keeps its height, however many tags there are. */
export const TagsBelow: Story = { args: { tagsPosition: "below" } };
export const Empty: Story = { args: { value: [] } };
export const Limit: Story = { args: { max: 3, clearable: true } };
export const Invalid: Story = { args: { value: [], invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };
export const Addresses: Story = {
  render: () => ({
    props: {
      delimiters: [",", ";", " "],
      start: ["zoe@example.com"],
      lower: (tag: string) => tag.toLowerCase(),
      check: (tag: string) => /^\S+@\S+\.\S+$/.test(tag) || `${tag} is not an email address`,
    },
    moduleMetadata: { imports: [NexaTagsInput] },
    template: `<nexa-tags-input label="Invite people" helperText="Paste a whole list if you like." fullWidth [delimiters]="delimiters" [transform]="lower" [validate]="check" [value]="start" />`,
  }),
};
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: INPUT_SIZES },
    moduleMetadata: { imports: [NexaTagsInput] },
    template: `<div style="display: grid; gap: 16px; justify-items: start">
      @for (one of sizes; track one) {
        <nexa-tags-input [errorText]="errorText" [placeholder]="placeholder" [value]="value" [max]="max" [variant]="variant" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [clearable]="clearable" [tagsPosition]="tagsPosition" [addOnBlur]="addOnBlur" [allowDuplicates]="allowDuplicates" [size]="one" [label]="'Size ' + one" />
      }
    </div>`,
  }),
};
