import { INPUT_SIZES, INPUT_VARIANTS, type ListboxOption } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaAvatar } from "../avatar/avatar";
import { NexaButton } from "../button/button";
import { NEXA_DIALOG } from "../dialog/dialog";
import { NexaOption } from "../listbox/listbox";
import { NexaSelect, NexaSelectValue } from "./select";

const fruit: ListboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "grape", label: "Grape" },
  { value: "mango", label: "Mango" },
];
const grouped: ListboxOption[] = [
  { value: "apple", label: "Apple", group: "Fruit" },
  { value: "pear", label: "Pear", group: "Fruit" },
  { value: "carrot", label: "Carrot", group: "Vegetables" },
  { value: "leek", label: "Leek", group: "Vegetables" },
];

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  options: ListboxOption[];
  value: string | string[] | null;
  variant: (typeof INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  multiple: boolean;
  maxShown: number | undefined;
  clearable: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  loading: boolean;
  fullWidth: boolean;
};

const meta: Meta<Args> = {
  title: "Components/Select",
  args: {
    label: "Fruit",
    helperText: "Pick your favourite.",
    errorText: "Choose a fruit first.",
    options: fruit,
    value: null,
    variant: "outline",
    size: "md",
    multiple: false,
    maxShown: undefined,
    clearable: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    loading: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    options: { control: false },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaSelect] },
    template: `<div style="width: 16rem"><nexa-select [label]="label" [helperText]="helperText" [errorText]="errorText"
      [options]="options" [(value)]="value" [variant]="variant" [size]="size" [multiple]="multiple"
      [maxShown]="maxShown" [clearable]="clearable" [disabled]="disabled" [readOnly]="readOnly" [required]="required"
      [invalid]="invalid" [loading]="loading" [fullWidth]="fullWidth" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Loading: Story = { args: { loading: true, options: [] } };
export const Empty: Story = { args: { options: [] } };
export const Clearable: Story = { args: { clearable: true, value: "banana" } };
export const Disabled: Story = { args: { disabled: true, value: "banana" } };
export const ReadOnly: Story = { args: { readOnly: true, value: "banana" } };
export const Groups: Story = { args: { options: grouped, label: "Food" } };
export const Multiple: Story = {
  args: { multiple: true, clearable: true, maxShown: 2, value: ["apple", "banana", "mango"] },
};

export const Sizes: Story = {
  render: () => ({
    props: { fruit },
    moduleMetadata: { imports: [NexaSelect] },
    template: `<div style="display: grid; gap: 1rem">
      <nexa-select label="sm" size="sm" [options]="fruit" />
      <nexa-select label="md" size="md" [options]="fruit" />
      <nexa-select label="lg" size="lg" [options]="fruit" />
    </div>`,
  }),
};

export const Descriptions: Story = {
  render: () => ({
    props: {
      roles: [
        { value: "viewer", label: "Viewer", description: "Can read everything" },
        { value: "editor", label: "Editor", description: "Can read and change everything" },
        { value: "admin", label: "Admin", description: "Can also manage people" },
      ],
    },
    moduleMetadata: { imports: [NexaSelect] },
    template: `<nexa-select label="Role" value="editor" [options]="roles" />`,
  }),
};

export const LongList: Story = {
  render: () => ({
    props: {
      years: Array.from({ length: 100 }, (_, i) => String(2026 - i)).map((y) => ({ value: y, label: y })),
    },
    moduleMetadata: { imports: [NexaSelect] },
    template: `<nexa-select label="Year" value="1990" [options]="years" />`,
  }),
};

export const CustomRendering: Story = {
  render: () => ({
    props: {
      people: [
        { value: "1", label: "Ada Lovelace" },
        { value: "2", label: "Grace Hopper" },
        { value: "3", label: "Alan Turing" },
      ],
    },
    moduleMetadata: { imports: [NexaSelect, NexaSelectValue, NexaOption, NexaAvatar] },
    template: `<nexa-select label="Assignee" value="1" [options]="people">
      <ng-template nexaOption let-person>
        <span style="display: flex; align-items: center; gap: 0.5rem">
          <nexa-avatar [name]="person.label" size="xs" /> {{ person.label }}
        </span>
      </ng-template>
      <ng-template nexaSelectValue let-people>
        <span style="display: flex; align-items: center; gap: 0.5rem">
          <nexa-avatar [name]="people[0].label" size="xs" /> {{ people[0].label }}
        </span>
      </ng-template>
    </nexa-select>`,
  }),
};

export const InDialog: Story = {
  render: () => ({
    props: { fruit },
    moduleMetadata: { imports: [NexaSelect, NexaButton, ...NEXA_DIALOG] },
    template: `<button nexaButton [nexaDialogTrigger]="dialog">Open dialog</button>
      <nexa-dialog #dialog>
        <h2 nexaDialogTitle>Order</h2>
        <div nexaDialogBody><nexa-select label="Fruit" fullWidth [options]="fruit" /></div>
      </nexa-dialog>`,
  }),
};

export const ReactiveForm: Story = {
  render: () => ({
    props: { fruit, control: new FormControl<string | null>(null, Validators.required) },
    moduleMetadata: { imports: [NexaSelect, ReactiveFormsModule] },
    template: `<nexa-select label="Fruit" helperText="Leave it empty to see the error."
      errorText="Choose a fruit." [options]="fruit" [formControl]="control" />
      <p>Value: {{ control.value ?? "none" }}</p>`,
  }),
};
