import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  COLLAPSIBLE_CHEVRON_POSITIONS,
  COLLAPSIBLE_SIZES,
  COLLAPSIBLE_VARIANTS,
  type CollapsibleChevronPosition,
  type CollapsibleSize,
  type CollapsibleVariant,
} from "@nexa-ui/core";
import { NEXA_COLLAPSIBLE } from "./collapsible";

type Args = {
  label: string;
  openLabel: string | undefined;
  description: string | undefined;
  variant: CollapsibleVariant;
  size: CollapsibleSize;
  chevronPosition: CollapsibleChevronPosition;
  inline: boolean;
  bordered: boolean;
  disabled: boolean;
};
const moduleMetadata = { imports: [NEXA_COLLAPSIBLE] };
const text =
  "We send your order within two working days. You get a mail with a link, so you can see where it is.";
const icon = `<svg nexaCollapsibleIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
  <path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8" /></svg>`;
const inputs = `style="width: 380px" [openLabel]="openLabel" [description]="description" [size]="size"
  [chevronPosition]="chevronPosition" [inline]="inline" [bordered]="bordered" [disabled]="disabled"`;

const meta: Meta<Args> = {
  title: "Components/Collapsible",
  args: {
    label: "Shipping",
    openLabel: undefined,
    description: undefined,
    variant: "plain",
    size: "md",
    chevronPosition: "end",
    inline: false,
    bordered: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: COLLAPSIBLE_VARIANTS },
    size: { control: "inline-radio", options: COLLAPSIBLE_SIZES },
    chevronPosition: { control: "inline-radio", options: COLLAPSIBLE_CHEVRON_POSITIONS },
  },
};

export default meta;
type Story = StoryObj<Args>;

export const TextOnly: Story = {
  args: { label: "Show details", openLabel: "Hide details" },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<nexa-collapsible [label]="label" [variant]="variant" ${inputs}>${text}</nexa-collapsible>`,
  }),
};
/** `inline`: the button is as wide as its text, for a small "show more" in a page. */
export const ArrowNextToTheText: Story = {
  args: { label: "Show details", openLabel: "Hide details", inline: true },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<nexa-collapsible [label]="label" [variant]="variant" ${inputs}>${text}</nexa-collapsible>`,
  }),
};
export const TextWithIcon: Story = {
  args: { description: "Two working days", variant: "subtle" },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<nexa-collapsible [label]="label" [variant]="variant" ${inputs}>${icon}${text}</nexa-collapsible>`,
  }),
};
export const Variants: Story = {
  render: (args) => ({
    props: { ...args, variants: COLLAPSIBLE_VARIANTS },
    moduleMetadata,
    template: `<div style="display: grid; gap: 20px">
      @for (v of variants; track v) {
        <nexa-collapsible [open]="true" [label]="v" [variant]="v" ${inputs}>${icon}${text}</nexa-collapsible>
      }
    </div>`,
  }),
};
