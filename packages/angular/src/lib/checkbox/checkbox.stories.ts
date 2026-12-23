import { CHECKBOX_SIZES, CHECKBOX_VARIANTS, getGroupCheckedState, type CheckedState } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { Component, computed, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaCheckbox } from "./checkbox";

type Args = {
  label: string;
  checked: CheckedState;
  variant: (typeof CHECKBOX_VARIANTS)[number];
  size: (typeof CHECKBOX_SIZES)[number];
  labelPosition: "end" | "start";
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  helperText: string;
  errorText: string;
};

const meta: Meta<Args> = {
  title: "Components/Checkbox",
  args: {
    label: "Remember me",
    checked: false,
    variant: "solid",
    size: "md",
    labelPosition: "end",
    disabled: false,
    readOnly: false,
    invalid: false,
    helperText: "",
    errorText: "",
  },
  argTypes: {
    variant: { control: "select", options: CHECKBOX_VARIANTS },
    size: { control: "select", options: CHECKBOX_SIZES },
    labelPosition: { control: "inline-radio", options: ["end", "start"] },
    checked: { control: "select", options: [false, true, "indeterminate"] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaCheckbox] },
    template: `<nexa-checkbox [(checked)]="checked" [variant]="variant" [size]="size" [labelPosition]="labelPosition"
      [disabled]="disabled" [readOnly]="readOnly" [invalid]="invalid" [helperText]="helperText" [errorText]="errorText"
      >{{ label }}</nexa-checkbox>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Checked: Story = { args: { checked: true } };
export const Indeterminate: Story = { args: { checked: "indeterminate" } };
export const Outline: Story = { args: { variant: "outline", checked: true } };
export const LabelStart: Story = { args: { labelPosition: "start" } };
export const WithHelperText: Story = { args: { helperText: "Keeps you signed in for 30 days." } };
export const Invalid: Story = {
  args: { invalid: true, label: "I accept the terms", errorText: "You must accept the terms." },
};
export const Disabled: Story = { args: { disabled: true, checked: true } };
export const ReadOnly: Story = { args: { readOnly: true, checked: true } };

export const ReactiveForm: Story = {
  render: () => ({
    props: { control: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }) },
    moduleMetadata: { imports: [NexaCheckbox, ReactiveFormsModule] },
    template: `<nexa-checkbox [formControl]="control" errorText="You must accept the terms.">I accept the terms</nexa-checkbox>
      <p>value: {{ control.value }}, status: {{ control.status }}</p>`,
  }),
};

@Component({
  selector: "nexa-select-all-demo",
  imports: [NexaCheckbox],
  template: `
    <div style="display: grid; gap: 8px">
      <nexa-checkbox [checked]="all()" (checkedChange)="setAll($event)">All toppings</nexa-checkbox>
      <div style="display: grid; gap: 8px; padding-inline-start: 24px">
        @for (name of names; track name; let i = $index) {
          <nexa-checkbox [checked]="selected()[i]" (checkedChange)="setOne(i, $event)">{{
            name
          }}</nexa-checkbox>
        }
      </div>
    </div>
  `,
})
class SelectAllDemo {
  readonly names = ["Cheese", "Mushrooms", "Olives"];
  readonly selected = signal([true, false, false]);
  readonly all = computed(() => getGroupCheckedState(this.selected()));
  setAll(next: CheckedState) {
    this.selected.update((list) => list.map(() => next === true));
  }
  setOne(index: number, next: CheckedState) {
    this.selected.update((list) => list.map((v, i) => (i === index ? next === true : v)));
  }
}

/** The classic use of indeterminate: a parent that reflects its children. */
export const SelectAll: Story = {
  render: () => ({ moduleMetadata: { imports: [SelectAllDemo] }, template: `<nexa-select-all-demo />` }),
};
