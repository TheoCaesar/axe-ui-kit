import { TEXTAREA_RESIZE, TEXTAREA_SIZES, TEXTAREA_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaTextarea } from "./textarea";

type Args = {
  label: string;
  value: string;
  placeholder: string;
  variant: (typeof TEXTAREA_VARIANTS)[number];
  size: (typeof TEXTAREA_SIZES)[number];
  resize: (typeof TEXTAREA_RESIZE)[number];
  autoResize: boolean;
  rows: number;
  maxRows: number | undefined;
  maxLength: number | undefined;
  showCount: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  fullWidth: boolean;
  helperText: string;
  errorText: string;
};

const meta: Meta<Args> = {
  title: "Components/Textarea",
  args: {
    label: "Comment",
    value: "",
    placeholder: "Write something…",
    variant: "outline",
    size: "md",
    resize: "vertical",
    autoResize: false,
    rows: 3,
    maxRows: undefined,
    maxLength: undefined,
    showCount: false,
    disabled: false,
    readOnly: false,
    invalid: false,
    fullWidth: false,
    helperText: "",
    errorText: "",
  },
  argTypes: {
    variant: { control: "select", options: TEXTAREA_VARIANTS },
    size: { control: "select", options: TEXTAREA_SIZES },
    resize: { control: "select", options: TEXTAREA_RESIZE },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaTextarea] },
    template: `<nexa-textarea [label]="label" [(value)]="value" [placeholder]="placeholder" [variant]="variant"
      [size]="size" [resize]="resize" [autoResize]="autoResize" [rows]="rows" [maxRows]="maxRows"
      [maxLength]="maxLength" [showCount]="showCount" [disabled]="disabled" [readOnly]="readOnly"
      [invalid]="invalid" [fullWidth]="fullWidth" [helperText]="helperText" [errorText]="errorText" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Large: Story = { args: { size: "lg" } };
export const WithHelperText: Story = { args: { helperText: "Markdown is supported." } };
export const CharacterCount: Story = { args: { maxLength: 280, showCount: true } };
/** Grows with the text from 2 to 6 lines, then scrolls. */
export const AutoResize: Story = {
  args: { autoResize: true, rows: 2, maxRows: 6, helperText: "Grows up to 6 lines." },
};
export const NoResizeHandle: Story = { args: { resize: "none" } };
export const Invalid: Story = { args: { invalid: true, errorText: "Please write at least 10 characters." } };
export const Disabled: Story = { args: { disabled: true, value: "Can't edit this." } };
export const ReadOnly: Story = { args: { readOnly: true, value: "Read, but not edit." } };

export const ReactiveForm: Story = {
  render: () => ({
    props: {
      control: new FormControl("", {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(10)],
      }),
    },
    moduleMetadata: { imports: [NexaTextarea, ReactiveFormsModule] },
    template: `<nexa-textarea label="Feedback" [formControl]="control" autoResize [maxRows]="6"
      errorText="Please write at least 10 characters." />
      <p>status: {{ control.status }}</p>`,
  }),
};
