import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  TOGGLE_COLORS,
  TOGGLE_GROUP_ORIENTATIONS,
  TOGGLE_GROUP_SELECTIONS,
  TOGGLE_GROUP_VARIANTS,
  TOGGLE_SIZES,
  type ToggleColor,
  type ToggleGroupOrientation,
  type ToggleGroupSelection,
  type ToggleGroupVariant,
  type ToggleSize,
} from "@nexa-ui/core";
import { NEXA_TOGGLE_GROUP } from "./toggle-group";

type Args = {
  variant: ToggleGroupVariant;
  color: ToggleColor;
  size: ToggleSize;
  orientation: ToggleGroupOrientation;
  selection: ToggleGroupSelection;
  allowEmpty: boolean;
  fullWidth: boolean;
  disabled: boolean;
};
const imports = [NEXA_TOGGLE_GROUP];
const periods = `
      <button nexaToggleItem value="day">Day</button>
      <button nexaToggleItem value="week">Week</button>
      <button nexaToggleItem value="month">Month</button>`;

const meta: Meta<Args> = {
  title: "Components/ToggleGroup",
  args: {
    variant: "outline",
    color: "neutral",
    size: "md",
    orientation: "horizontal",
    selection: "single",
    allowEmpty: true,
    fullWidth: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: TOGGLE_GROUP_VARIANTS },
    color: { control: "inline-radio", options: TOGGLE_COLORS },
    size: { control: "inline-radio", options: TOGGLE_SIZES },
    orientation: { control: "inline-radio", options: TOGGLE_GROUP_ORIENTATIONS },
    selection: { control: "inline-radio", options: TOGGLE_GROUP_SELECTIONS },
  },
  render: (args) => ({
    props: { ...args },
    moduleMetadata: { imports },
    template: `
      <nexa-toggle-group aria-label="Period" [value]="['week']" [variant]="variant" [color]="color" [size]="size"
        [orientation]="orientation" [selection]="selection" [allowEmpty]="allowEmpty" [fullWidth]="fullWidth"
        [disabled]="disabled">${periods}
      </nexa-toggle-group>`,
  }),
};
export default meta;
type Story = StoryObj<Args>;

const show = (template: string, props: Record<string, unknown> = {}): Story => ({
  render: () => ({ props, moduleMetadata: { imports }, template }),
});

export const Playground: Story = {};

export const Variants: Story = show(
  `<div style="display: grid; gap: 16px; justify-items: start">
    @for (variant of variants; track variant) {
      @for (color of colors; track color) {
        <nexa-toggle-group [attr.aria-label]="variant + ' ' + color" [variant]="variant" [color]="color"
          [value]="['week']" [allowEmpty]="false">${periods}</nexa-toggle-group>
      }
    }
  </div>`,
  { variants: TOGGLE_GROUP_VARIANTS, colors: TOGGLE_COLORS },
);

export const Sizes: Story = show(
  `<div style="display: grid; gap: 16px; justify-items: start">
    @for (size of sizes; track size) {
      <nexa-toggle-group [attr.aria-label]="size" [size]="size" [value]="['day']">${periods}</nexa-toggle-group>
    }
  </div>`,
  { sizes: TOGGLE_SIZES },
);

export const TextStyle: Story = show(`
  <nexa-toggle-group aria-label="Text style" selection="multiple" variant="ghost" [value]="['bold']">
    <button nexaToggleItem value="bold" aria-label="Bold"><b>B</b></button>
    <button nexaToggleItem value="italic" aria-label="Italic"><i>I</i></button>
    <button nexaToggleItem value="underline" aria-label="Underline"><u>U</u></button>
  </nexa-toggle-group>`);

export const VerticalAndDisabled: Story = show(`
  <div style="display: flex; flex-wrap: wrap; gap: 24px">
    <nexa-toggle-group aria-label="Vertical" orientation="vertical" [value]="['day']">${periods}</nexa-toggle-group>
    <nexa-toggle-group aria-label="Vertical segmented" orientation="vertical" variant="segmented" [value]="['day']">${periods}</nexa-toggle-group>
    <nexa-toggle-group aria-label="Disabled" disabled [value]="['day']">${periods}</nexa-toggle-group>
  </div>`);

export const FullWidth: Story = show(`
  <div style="width: min(400px, 80vw)">
    <nexa-toggle-group aria-label="Period" fullWidth variant="segmented" [value]="['week']">${periods}</nexa-toggle-group>
  </div>`);

export const OnItsOwn: Story = show(`
  <div style="display: flex; gap: 8px">
    <button nexaToggle>Mute</button>
    <button nexaToggle variant="outline" color="primary" [pressed]="true">Follow</button>
    <button nexaToggle disabled>Disabled</button>
  </div>`);
