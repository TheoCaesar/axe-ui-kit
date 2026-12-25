import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FLAG_COUNTRIES, FLAG_SHAPES, FLAG_SIZES, getCountryName } from "@nexa-ui/core";
import { bind, show } from "./finance-story";
import { NexaFlag } from "./flag";

const moduleMetadata = { imports: [NexaFlag] };
const meta: Meta = {
  title: "Finance/Flag",
  args: { country: "NL", size: "lg" },
  argTypes: {
    country: { control: "select", options: FLAG_COUNTRIES },
    size: { control: "select", options: FLAG_SIZES },
    shape: { control: "select", options: FLAG_SHAPES },
  },
  render: show("nexa-flag", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const Shapes: Story = {
  render: (args) => ({
    props: { ...args, list: FLAG_SHAPES },
    moduleMetadata,
    template: `<div style="display: flex; gap: 16px">@for (one of list; track one) { <nexa-flag ${bind(args)} [shape]="one" /> }</div>`,
  }),
};
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, list: FLAG_SIZES },
    moduleMetadata,
    template: `<div style="display: flex; gap: 16px; align-items: center">@for (one of list; track one) { <nexa-flag ${bind(args, "size")} [size]="one" /> }</div>`,
  }),
};
export const AllFlags: Story = {
  parameters: { layout: "padded" },
  render: (args) => ({
    props: { ...args, list: FLAG_COUNTRIES, getName: (code: string) => getCountryName(code, "en") },
    moduleMetadata,
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr)); gap: 16px">@for (one of list; track one) { <span style="display: flex; gap: 8px; align-items: center; font-size: 13px"><nexa-flag ${bind(args, "country")} [country]="one" /> {{ getName(one) }}</span> }</div>`,
  }),
};
/** A country without a drawing shows its letters. Give it a picture with `src`. */
export const NotInTheKit: Story = { args: { country: "XK" } };
