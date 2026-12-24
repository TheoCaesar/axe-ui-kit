import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  SCROLL_TO_TOP_PLACEMENTS,
  SCROLL_TO_TOP_SIZES,
  SCROLL_TO_TOP_VARIANTS,
  type ScrollToTopPlacement,
  type ScrollToTopSize,
  type ScrollToTopVariant,
} from "@nexa-ui/core";
import { NexaScrollToTop } from "./scroll-to-top";

type Args = {
  placement: ScrollToTopPlacement;
  size: ScrollToTopSize;
  variant: ScrollToTopVariant;
  showProgress: boolean;
  threshold: number;
};
const moduleMetadata = { imports: [NexaScrollToTop] };
const inputs = `[placement]="placement" [size]="size" [variant]="variant" [showProgress]="showProgress" [threshold]="threshold"`;
const rows = (count: number) => Array.from({ length: count }, (_, i) => i);
const text = `<p style="max-width: 560px">Scroll down, and a button shows up in the corner.</p>
  @for (row of rows; track row) {
    <p style="max-width: 560px; line-height: 1.7">The rain had stopped an hour ago, and still nobody went outside. There was tea, and there was time.</p>
  }`;

const meta: Meta<Args> = {
  title: "Components/Scroll to top",
  args: { placement: "bottom-end", size: "md", variant: "primary", showProgress: false, threshold: 200 },
  argTypes: {
    placement: { control: "inline-radio", options: SCROLL_TO_TOP_PLACEMENTS },
    size: { control: "inline-radio", options: SCROLL_TO_TOP_SIZES },
    variant: { control: "inline-radio", options: SCROLL_TO_TOP_VARIANTS },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: { ...args, rows: rows(30) },
    moduleMetadata,
    template: `${text}<button nexaScrollToTop ${inputs}></button>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const APage: Story = {};
/** The ring shows how far you are. */
export const WithProgress: Story = { args: { showProgress: true, variant: "surface" } };
export const InABox: Story = {
  args: { threshold: 80, size: "sm" },
  render: (args) => ({
    props: { ...args, rows: rows(12) },
    moduleMetadata,
    template: `<div style="position: relative; max-width: 420px">
      <div #box tabindex="0" style="height: 280px; overflow: auto; padding: 16px; border-radius: var(--nexa-radius-lg); background: var(--nexa-color-panel)">${text}</div>
      <button nexaScrollToTop [container]="box" ${inputs}></button>
    </div>`,
  }),
};
