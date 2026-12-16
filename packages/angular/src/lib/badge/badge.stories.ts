import { BADGE_COLORS, BADGE_OVERLAPS, BADGE_PLACEMENTS, BADGE_SIZES, BADGE_VARIANTS } from "@axe-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { AxeButton } from "../button/button";
import { AxeBadge, AxeBadgeAnchor } from "./badge";

type Args = {
  text: string;
  variant: (typeof BADGE_VARIANTS)[number];
  color: (typeof BADGE_COLORS)[number];
  size: (typeof BADGE_SIZES)[number];
  pill: boolean;
};

const meta: Meta<Args> = {
  title: "Components/Badge",
  args: { text: "Beta", variant: "subtle", color: "neutral", size: "md", pill: false },
  argTypes: {
    variant: { control: "select", options: BADGE_VARIANTS },
    color: { control: "select", options: BADGE_COLORS },
    size: { control: "select", options: BADGE_SIZES },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [AxeBadge] },
    template: `<span axeBadge [variant]="variant" [color]="color" [size]="size" [pill]="pill">{{ text }}</span>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

const circle = `<span style="display:inline-block;width:40px;height:40px;border-radius:50%;background:var(--axe-color-primary-subtle)"></span>`;
const bell = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
  <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>`;

export const Default: Story = {};
export const Matrix: Story = {
  render: () => ({
    props: { variants: BADGE_VARIANTS, colors: BADGE_COLORS },
    moduleMetadata: { imports: [AxeBadge] },
    template: `<div style="display: grid; gap: 12px">
      @for (v of variants; track v) {
        <div style="display: flex; gap: 8px">
          @for (c of colors; track c) { <span axeBadge [variant]="v" [color]="c">{{ c }}</span> }
        </div>
      }
    </div>`,
  }),
};
export const Pill: Story = { args: { pill: true, color: "info", text: "12 new" } };

export const OnAnIcon: Story = {
  render: () => ({
    props: { counts: [3, 42, 150] },
    moduleMetadata: { imports: [AxeBadgeAnchor, AxeButton] },
    template: `<div style="display: flex; gap: 32px">
      @for (n of counts; track n) {
        <axe-badge-anchor [content]="n" [label]="n + ' notifications'">
          <button axeButton variant="ghost" aria-label="Notifications">${bell}</button>
        </axe-badge-anchor>
      }
    </div>`,
  }),
};
export const Placements: Story = {
  render: () => ({
    props: { placements: BADGE_PLACEMENTS },
    moduleMetadata: { imports: [AxeBadgeAnchor] },
    template: `<div style="display: flex; gap: 32px">
      @for (p of placements; track p) {
        <axe-badge-anchor [content]="p" [placement]="p" color="primary">${circle}</axe-badge-anchor>
      }
    </div>`,
  }),
};
export const Overlap: Story = {
  render: () => ({
    props: { overlaps: BADGE_OVERLAPS },
    moduleMetadata: { imports: [AxeBadgeAnchor] },
    template: `<div style="display: flex; gap: 32px">
      @for (o of overlaps; track o) {
        <axe-badge-anchor dot [overlap]="o" color="success" label="Online">${circle}</axe-badge-anchor>
      }
    </div>`,
  }),
};
export const MaxAndZero: Story = {
  render: () => ({
    props: { count: 1 },
    moduleMetadata: { imports: [AxeBadgeAnchor, AxeButton] },
    template: `<div style="display: flex; gap: 24px; align-items: center">
      <axe-badge-anchor [content]="count" [max]="9" [label]="count + ' items in cart'">${circle}</axe-badge-anchor>
      <button axeButton size="sm" (click)="count = count + 1">Add</button>
      <button axeButton size="sm" variant="secondary" (click)="count = 0">Clear</button>
    </div>`,
  }),
};
