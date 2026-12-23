import {
  TIMELINE_ALIGNS,
  TIMELINE_COLORS,
  TIMELINE_ORIENTATIONS,
  TIMELINE_SIZES,
  TIMELINE_TIME_POSITIONS,
  TIMELINE_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NEXA_TIMELINE } from "./timeline";

type Args = {
  orientation: (typeof TIMELINE_ORIENTATIONS)[number];
  align: (typeof TIMELINE_ALIGNS)[number];
  variant: (typeof TIMELINE_VARIANTS)[number];
  size: (typeof TIMELINE_SIZES)[number];
  timePosition: (typeof TIMELINE_TIME_POSITIONS)[number];
};

const imports = [NEXA_TIMELINE];
const CHECK = `<svg nexaTimelineIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
  stroke-linecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>`;
const EVENTS = `
  <li nexaTimelineItem time="09:12" itemTitle="Ordered">Paid by card.</li>
  <li nexaTimelineItem time="11:40" itemTitle="Packed"></li>
  <li nexaTimelineItem time="14:30" itemTitle="On its way" line="dashed">With the courier.</li>
  <li nexaTimelineItem time="Tomorrow" itemTitle="Delivery" color="neutral"></li>`;

const meta: Meta<Args> = {
  title: "Components/Timeline",
  args: { orientation: "vertical", align: "start", variant: "solid", size: "md", timePosition: "inline" },
  argTypes: {
    orientation: { control: "select", options: TIMELINE_ORIENTATIONS },
    align: { control: "select", options: TIMELINE_ALIGNS },
    variant: { control: "select", options: TIMELINE_VARIANTS },
    size: { control: "select", options: TIMELINE_SIZES },
    timePosition: { control: "select", options: TIMELINE_TIME_POSITIONS },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<ol nexaTimeline [orientation]="orientation" [align]="align" [variant]="variant" [size]="size"
      [timePosition]="timePosition">${EVENTS}</ol>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Sizes: Story = {
  render: () => ({
    props: { sizes: TIMELINE_SIZES },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 32px; grid-template-columns: repeat(3, 1fr)">
      @for (s of sizes; track s) { <ol nexaTimeline [size]="s">${EVENTS}</ol> }
    </div>`,
  }),
};
/** The dots, with and without an icon, in every colour. */
export const Dots: Story = {
  render: () => ({
    props: { variants: TIMELINE_VARIANTS, colors: TIMELINE_COLORS },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 32px; grid-template-columns: repeat(3, 1fr)">
      @for (v of variants; track v) {
        <ol nexaTimeline [variant]="v">
          @for (c of colors; track c) { <li nexaTimelineItem [color]="c" [itemTitle]="c">${CHECK}</li> }
          <li nexaTimelineItem itemTitle="no icon"></li>
          <li nexaTimelineItem itemTitle="loading" loading></li>
        </ol>
      }
    </div>`,
  }),
};
export const Sides: Story = {
  render: () => ({
    props: { aligns: TIMELINE_ALIGNS, positions: TIMELINE_TIME_POSITIONS },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 48px; max-width: 560px">
      @for (a of aligns; track a) {
        @for (p of positions; track p) { <ol nexaTimeline [align]="a" [timePosition]="p">${EVENTS}</ol> }
      }
    </div>`,
  }),
};
export const Horizontal: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 48px">
      <ol nexaTimeline orientation="horizontal">${EVENTS}</ol>
      <ol nexaTimeline orientation="horizontal" timePosition="opposite">
        <li nexaTimelineItem time="Monday" itemTitle="Ordered" color="success">
          ${CHECK} Paid by card, and confirmed by email a minute later.
        </li>
        <li nexaTimelineItem time="Tuesday" itemTitle="Packed" color="success">${CHECK}</li>
        <li nexaTimelineItem time="Today" itemTitle="On its way" loading line="dashed"></li>
        <li nexaTimelineItem time="Tomorrow" itemTitle="Delivery" color="neutral"></li>
      </ol>
    </div>`,
  }),
};
