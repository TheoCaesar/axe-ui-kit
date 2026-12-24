import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  SCROLLSPY_ORIENTATIONS,
  SCROLLSPY_SIZES,
  SCROLLSPY_VARIANTS,
  type ScrollspyOrientation,
  type ScrollspySize,
  type ScrollspyVariant,
} from "@nexa-ui/core";
import { NexaScrollspy } from "./scrollspy";

type Args = { variant: ScrollspyVariant; size: ScrollspySize; orientation: ScrollspyOrientation };
const moduleMetadata = { imports: [NexaScrollspy] };
const items = [
  { value: "install", label: "Install" },
  { value: "npm", label: "With npm", level: 2 },
  { value: "pnpm", label: "With pnpm", level: 2 },
  { value: "theme", label: "Pick a theme" },
  { value: "components", label: "Use the components" },
  { value: "help", label: "Get help" },
];
const inputs = `[items]="items" [variant]="variant" [size]="size" [orientation]="orientation"`;
const content = `@for (item of items; track item.value) {
  <section style="min-height: 360px">
    <h2 style="margin-top: 0" [id]="item.value" [style.font-size.px]="item.level ? 18 : 24">{{ item.label }}</h2>
    <p style="line-height: 1.7">Scroll, or press a link. The link of the part you are reading is marked.</p>
  </section>
}`;

const meta: Meta<Args> = {
  title: "Components/Scrollspy",
  args: { variant: "line", size: "md", orientation: "vertical" },
  argTypes: {
    variant: { control: "inline-radio", options: SCROLLSPY_VARIANTS },
    size: { control: "inline-radio", options: SCROLLSPY_SIZES },
    orientation: { control: "inline-radio", options: SCROLLSPY_ORIENTATIONS },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: { ...args, items },
    moduleMetadata,
    template: `<div style="display: flex; gap: 48px; align-items: flex-start">
      <div style="flex: 1; max-width: 520px">${content}</div>
      <nexa-scrollspy heading="On this page" ${inputs} style="position: sticky; top: 24px; width: 220px" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const NextToAnArticle: Story = {};
export const Pills: Story = { args: { variant: "pill" } };
export const AboveAnArticle: Story = {
  args: { orientation: "horizontal" },
  render: (args) => ({
    props: { ...args, items },
    moduleMetadata,
    template: `<div style="max-width: 640px">
      <nexa-scrollspy offset="72" ${inputs} style="position: sticky; top: 0; z-index: 1; background: var(--nexa-color-page)" />
      ${content}
    </div>`,
  }),
};
