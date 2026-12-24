import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  SCROLL_AREA_HINTS,
  SCROLL_AREA_ORIENTATIONS,
  type ScrollAreaHint,
  type ScrollAreaOrientation,
} from "@nexa-ui/core";
import { NexaScrollArea } from "./scroll-area";

type Args = {
  hint: ScrollAreaHint;
  orientation: ScrollAreaOrientation;
  maxHeight: number | undefined;
  bordered: boolean;
  hideScrollbar: boolean;
};
const moduleMetadata = { imports: [NexaScrollArea] };
const inputs = `[hint]="hint" [orientation]="orientation" [maxHeight]="maxHeight" [bordered]="bordered" [hideScrollbar]="hideScrollbar"`;

const meta: Meta<Args> = {
  title: "Components/Scroll area",
  args: { hint: "shadow", orientation: "vertical", maxHeight: 220, bordered: false, hideScrollbar: false },
  argTypes: {
    hint: { control: "inline-radio", options: SCROLL_AREA_HINTS },
    orientation: { control: "inline-radio", options: SCROLL_AREA_ORIENTATIONS },
  },
  render: (args) => ({
    props: { ...args, rows: [1, 2, 3, 4, 5, 6, 7, 8] },
    moduleMetadata,
    template: `<div style="width: 340px">
      <nexa-scroll-area label="Rules" ${inputs}>
        <div style="padding: 16px">
          @for (row of rows; track row) {
            <p style="margin: 0 0 12px">{{ row }}. Be kind, say what you mean, and leave the kitchen as you found it. If something breaks, tell somebody.</p>
          }
        </div>
      </nexa-scroll-area>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** A shadow at the side where there is more. */
export const Shadow: Story = {};
/** The content fades out. */
export const Fade: Story = { args: { hint: "fade" } };
export const Sideways: Story = {
  args: { orientation: "horizontal", maxHeight: undefined },
  render: (args) => ({
    props: { ...args, hues: [210, 190, 170, 150, 130, 110, 90] },
    moduleMetadata,
    template: `<div style="width: 360px">
      <nexa-scroll-area label="Photos" ${inputs}>
        <div style="display: flex; gap: 12px; padding: 12px; width: max-content">
          @for (hue of hues; track hue) {
            <div style="width: 120px; height: 90px; border-radius: 8px" [style.background]="'hsl(' + hue + ' 60% 60%)'"></div>
          }
        </div>
      </nexa-scroll-area>
    </div>`,
  }),
};
