import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  HEADING_SIZES,
  LAYOUT_ALIGNS,
  LAYOUT_BREAKPOINTS,
  LAYOUT_DIRECTIONS,
  LAYOUT_GAPS,
  LAYOUT_JUSTIFIES,
  TEXT_COLORS,
  TEXT_SIZES,
} from "@nexa-ui/core";
import { NEXA_CARD } from "../card/card";
import { bind } from "../finance/finance-story";
import { NexaInput } from "../input/input";
import { NEXA_LAYOUT } from "./layout";

const moduleMetadata = { imports: [NexaInput, ...NEXA_CARD, ...NEXA_LAYOUT] };
const cards =
  "@for (name of ['One', 'Two', 'Three']; track name) { <div nexaCard><div nexaCardBody>{{ name }}</div></div> }";
const meta: Meta = {
  title: "Components/Layout",
  parameters: { layout: "padded" },
  args: {
    gap: "md",
    direction: "column",
    alignItems: "stretch",
    justify: "start",
    wrapItems: false,
    divided: false,
  },
  argTypes: {
    gap: { control: "select", options: LAYOUT_GAPS },
    direction: { control: "select", options: LAYOUT_DIRECTIONS },
    alignItems: { control: "select", options: LAYOUT_ALIGNS },
    justify: { control: "select", options: LAYOUT_JUSTIFIES },
    stackBelow: { control: "select", options: LAYOUT_BREAKPOINTS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<div nexaStack ${bind(args)}>${cards}</div>`,
  }),
};
export default meta;
type Story = StoryObj;

export const BelowEachOther: Story = {};
/** Make the window small: they go below each other. */
export const NextToEachOther: Story = {
  args: { direction: "row", stackBelow: "sm" },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<div nexaRow ${bind(args)}>${cards}</div>`,
  }),
};
/** As many columns as fit. */
export const Grids: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<div nexaGrid minWidth="140px" [gap]="gap"><div nexaGridItem span="full"><div nexaCard><div nexaCardBody>The whole row</div></div></div>${cards}</div>`,
  }),
};
export const Texts: Story = {
  render: () => ({
    props: { headings: HEADING_SIZES, texts: TEXT_SIZES, colors: TEXT_COLORS },
    moduleMetadata,
    template: `<div nexaContainer containerSize="md"><div nexaStack gap="lg">
      @for (size of headings; track size) { <h2 nexaHeading [textSize]="size">Heading {{ size }}</h2> }
      @for (size of texts; track size) { <p nexaText [textSize]="size">Text {{ size }}</p> }
      <div nexaRow wrapItems>@for (color of colors; track color) { <p nexaText [textColor]="color">{{ color }}</p> }</div>
      <p nexaText lines="2" style="max-width: 320px">This text is much longer than there is room for, so it stops after two lines with three dots. The rest is still there for screen readers.</p>
    </div></div>`,
  }),
};
export const FixedShape: Story = {
  render: () => ({
    moduleMetadata,
    template: `<div nexaAspectRatio="16/9" style="max-width: 360px"><div style="background: var(--nexa-color-primary)"></div></div>`,
  }),
};
export const FoundWords: Story = {
  render: () => ({
    props: { query: "ap" },
    moduleMetadata,
    template: `<div nexaStack><nexa-input label="Search" [(value)]="query" /><p nexaText><nexa-highlight text="Apples, grapes and paper" [query]="query" /></p></div>`,
  }),
};
