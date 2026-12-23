import { INPUT_SIZES, INPUT_VARIANTS, type ComboboxMatchMode, type ListboxOption } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaCombobox } from "./combobox";

const countries: ListboxOption[] = [
  { value: "br", label: "Brazil", group: "Americas" },
  { value: "ca", label: "Canada", group: "Americas" },
  { value: "ci", label: "Côte d’Ivoire", group: "Africa", keywords: ["Ivory Coast"] },
  { value: "gh", label: "Ghana", group: "Africa" },
  { value: "ke", label: "Kenya", group: "Africa" },
  { value: "nl", label: "Netherlands", group: "Europe", keywords: ["Holland"] },
  { value: "no", label: "Norway", group: "Europe" },
  { value: "es", label: "Spain", group: "Europe", keywords: ["España"] },
  { value: "jp", label: "Japan", group: "Asia" },
  { value: "vn", label: "Vietnam", group: "Asia" },
];
const plain = countries.map(({ value, label, keywords }) => ({ value, label, keywords }));

type Args = {
  label: string;
  placeholder: string;
  helperText: string;
  errorText: string;
  options: ListboxOption[];
  value: string | string[] | null;
  filter: ComboboxMatchMode;
  limit: number | undefined;
  variant: (typeof INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  multiple: boolean;
  hideSelected: boolean;
  maxSelected: number | undefined;
  clearable: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  loading: boolean;
  fullWidth: boolean;
  autoHighlight: boolean;
};

const imports = [NexaCombobox];

const meta: Meta<Args> = {
  title: "Components/Combobox",
  args: {
    label: "Country",
    placeholder: "Search…",
    helperText: "Try “holland” or “cote”.",
    errorText: "Choose a country.",
    options: plain,
    value: null,
    filter: "contains",
    limit: undefined,
    variant: "outline",
    size: "md",
    multiple: false,
    hideSelected: false,
    maxSelected: undefined,
    clearable: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    loading: false,
    fullWidth: false,
    autoHighlight: true,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    options: { control: false },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<div style="width: 20rem"><nexa-combobox [label]="label" [placeholder]="placeholder"
      [helperText]="helperText" [errorText]="errorText" [options]="options" [(value)]="value" [filter]="filter"
      [limit]="limit" [variant]="variant" [size]="size" [multiple]="multiple" [hideSelected]="hideSelected"
      [maxSelected]="maxSelected" [clearable]="clearable" [disabled]="disabled" [readOnly]="readOnly"
      [required]="required" [invalid]="invalid" [loading]="loading" [fullWidth]="fullWidth"
      [autoHighlight]="autoHighlight" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Groups: Story = { args: { options: countries } };
export const StartsWith: Story = { args: { filter: "startsWith", helperText: "Matches the first letters." } };
export const Clearable: Story = { args: { clearable: true, value: "nl" } };
export const Disabled: Story = { args: { disabled: true, value: "nl" } };
export const ReadOnly: Story = { args: { readOnly: true, value: "nl" } };
export const Multiple: Story = {
  args: {
    multiple: true,
    clearable: true,
    fullWidth: true,
    value: ["nl", "gh"],
    helperText: "Backspace removes the last one.",
  },
};
export const HideSelectedWithMaximum: Story = {
  args: {
    multiple: true,
    hideSelected: true,
    maxSelected: 3,
    fullWidth: true,
    value: [],
    helperText: "At most three.",
  },
};

export const Sizes: Story = {
  render: () => ({
    props: { plain },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 1rem">
      <nexa-combobox label="sm" size="sm" [options]="plain" />
      <nexa-combobox label="md" size="md" [options]="plain" />
      <nexa-combobox label="lg" size="lg" [options]="plain" />
    </div>`,
  }),
};

export const Creatable: Story = {
  render: () => {
    const tags = signal(["bug", "docs", "design"].map((tag) => ({ value: tag, label: tag })));
    return {
      props: {
        tags,
        add: (tag: string) => tags.update((all) => [...all, { value: tag, label: tag }]),
      },
      moduleMetadata: { imports },
      template: `<div style="width: 20rem"><nexa-combobox label="Tags" helperText="Type a new tag and press Enter."
        multiple creatable fullWidth [options]="tags()" (optionCreate)="add($event)" /></div>`,
    };
  },
};

/** The options come from a pretend server that takes half a second. */
export const FromServer: Story = {
  render: () => {
    const text = signal("");
    const loading = signal(false);
    const options = signal<ListboxOption[]>([]);
    let timer: ReturnType<typeof setTimeout>;
    const search = (typed: string) => {
      text.set(typed);
      options.set([]);
      clearTimeout(timer);
      loading.set(typed !== "");
      if (!typed) return;
      timer = setTimeout(() => {
        options.set(plain.filter((c) => c.label.toLowerCase().includes(typed.toLowerCase())));
        loading.set(false);
      }, 500);
    };
    return {
      props: { text, loading, options, search },
      moduleMetadata: { imports },
      template: `<nexa-combobox label="Country" [filter]="false" [loading]="loading()" [options]="options()"
        [emptyText]="text() ? 'No results' : 'Type to search'" (inputChange)="search($event)" />`,
    };
  },
};

/** 5,000 options; `limit` draws only the first 50 matches. */
export const HugeList: Story = {
  args: {
    label: "Item",
    helperText: "5,000 items, 50 shown.",
    limit: 50,
    options: Array.from({ length: 5000 }, (_, i) => ({ value: String(i), label: `Item ${i + 1}` })),
  },
};

export const ReactiveForm: Story = {
  render: () => ({
    props: { plain, control: new FormControl<string | null>(null, Validators.required) },
    moduleMetadata: { imports: [...imports, ReactiveFormsModule] },
    template: `<nexa-combobox label="Country" errorText="Choose a country." [options]="plain" [formControl]="control" />
      <p>Value: {{ control.value ?? "none" }}</p>`,
  }),
};
