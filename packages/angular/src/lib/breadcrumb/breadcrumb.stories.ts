import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  BREADCRUMB_COLLAPSE_MODES,
  BREADCRUMB_OVERFLOWS,
  BREADCRUMB_SEPARATORS,
  BREADCRUMB_SIZES,
  BREADCRUMB_UNDERLINES,
  type BreadcrumbCollapseMode,
  type BreadcrumbOverflow,
  type BreadcrumbSize,
  type BreadcrumbUnderline,
} from "@nexa-ui/core";
import { NEXA_BREADCRUMB } from "./breadcrumb";

type Args = {
  separator: string;
  size: BreadcrumbSize;
  overflow: BreadcrumbOverflow;
  underline: BreadcrumbUnderline;
  collapseMode: BreadcrumbCollapseMode;
  maxItems: number;
};
const imports = [NEXA_BREADCRUMB];
const items = [
  { label: "Home", href: "#home" },
  { label: "Shop", href: "#shop" },
  { label: "Clothing", href: "#clothing" },
  { label: "Shoes", href: "#shoes" },
  { label: "Running shoes", href: "#running" },
  { label: "Runner 3" },
];

const meta: Meta<Args> = {
  title: "Components/Breadcrumb",
  parameters: { layout: "padded" },
  args: {
    separator: "chevron",
    size: "md",
    overflow: "wrap",
    underline: "hover",
    collapseMode: "menu",
    maxItems: 0,
  },
  argTypes: {
    separator: { control: "select", options: BREADCRUMB_SEPARATORS },
    size: { control: "inline-radio", options: BREADCRUMB_SIZES },
    overflow: { control: "inline-radio", options: BREADCRUMB_OVERFLOWS },
    underline: { control: "inline-radio", options: BREADCRUMB_UNDERLINES },
    collapseMode: { control: "inline-radio", options: BREADCRUMB_COLLAPSE_MODES },
  },
  render: (args) => ({
    props: { ...args, items },
    moduleMetadata: { imports },
    template: `
      <nexa-breadcrumb [items]="items" [separator]="separator" [size]="size" [overflow]="overflow"
        [underline]="underline" [collapseMode]="collapseMode" [maxItems]="maxItems" />`,
  }),
};
export default meta;
type Story = StoryObj<Args>;

const show = (template: string, props: Record<string, unknown> = {}): Story => ({
  render: () => ({ props, moduleMetadata: { imports }, template }),
});

export const Playground: Story = {};

export const Separators: Story = show(
  `<div style="display: grid; gap: 16px">
    @for (separator of separators; track separator) {
      <nexa-breadcrumb [items]="items" [separator]="separator" [labels]="{ nav: separator }" />
    }
  </div>`,
  { items: items.slice(0, 4), separators: [...BREADCRUMB_SEPARATORS, "›"] },
);

export const HiddenPages: Story = show(
  `<div style="display: grid; gap: 16px">
    <nexa-breadcrumb [items]="items" maxItems="4" [labels]="{ nav: 'With a menu' }" />
    <nexa-breadcrumb [items]="items" maxItems="4" collapseMode="expand" [labels]="{ nav: 'In place' }" />
  </div>`,
  { items },
);

/** Drag the corner of the boxes. */
export const LittleRoom: Story = show(
  `<div style="display: grid; gap: 16px">
    @for (overflow of overflows; track overflow) {
      <div style="width: 260px; max-width: 100%; overflow: hidden; resize: horizontal">
        <nexa-breadcrumb [items]="items" [overflow]="overflow" [labels]="{ nav: overflow }" />
      </div>
    }
  </div>`,
  { items, overflows: BREADCRUMB_OVERFLOWS },
);

export const WithIcons: Story = show(`<nexa-breadcrumb [items]="items" />`, {
  items: [
    { label: "Home", href: "#home", icon: "M3 11l9-8 9 8M5 9.5V21h14V9.5", iconOnly: true },
    { label: "Files", href: "#files", icon: "M14 3H6v18h12V7zM14 3v4h4" },
    { label: "Old", href: "#old", disabled: true },
    { label: "Report" },
  ],
});
