import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  STICKY_BAR_ALIGNS,
  STICKY_BAR_PLACEMENTS,
  type StickyBarAlign,
  type StickyBarPlacement,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaInput } from "../input/input";
import { NexaStickyBar } from "./sticky-bar";

type Args = {
  placement: StickyBarPlacement;
  align: StickyBarAlign;
  floating: boolean;
  hideOnScroll: boolean;
  bordered: boolean;
};
const bar = `<nexa-sticky-bar [placement]="placement" [align]="align" [floating]="floating" [hideOnScroll]="hideOnScroll" [bordered]="bordered">
  <span>{{ saved ? "Everything is saved" : "You have changes that are not saved" }}</span>
  <span style="display: flex; gap: 8px">
    <button nexaButton variant="secondary" (click)="saved = false">Cancel</button>
    <button nexaButton (click)="saved = true">Save</button>
  </span>
</nexa-sticky-bar>`;

const meta: Meta<Args> = {
  title: "Components/Sticky bar",
  args: { placement: "bottom", align: "between", floating: false, hideOnScroll: false, bordered: false },
  argTypes: {
    placement: { control: "inline-radio", options: STICKY_BAR_PLACEMENTS },
    align: { control: "inline-radio", options: STICKY_BAR_ALIGNS },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: {
      ...args,
      saved: false,
      fields: [
        "Name",
        "Street",
        "City",
        "Country",
        "Phone",
        "Company",
        "Tax number",
        "Website",
        "Language",
        "Notes",
      ],
    },
    moduleMetadata: { imports: [NexaButton, NexaInput, NexaStickyBar] },
    template: `<div style="max-width: 560px; margin: 0 auto">
      @if (placement === "top") { ${bar} }
      <div style="display: grid; gap: 20px; padding: 16px 0">
        @for (field of fields; track field) { <nexa-input fullWidth [label]="field" /> }
      </div>
      @if (placement !== "top") { ${bar} }
      <p>The end of the page. The bar is back in its own place here.</p>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const BelowAForm: Story = {};
export const Floating: Story = { args: { floating: true } };
/** Goes away while you scroll down, and comes back while you scroll up. */
export const HidesWhileScrolling: Story = { args: { placement: "top", hideOnScroll: true } };
