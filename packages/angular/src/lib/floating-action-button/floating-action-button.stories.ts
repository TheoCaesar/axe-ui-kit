import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  FAB_COLORS,
  FAB_PLACEMENTS,
  FAB_SIZES,
  type FabColor,
  type FabPlacement,
  type FabPosition,
  type FabSize,
} from "@nexa-ui/core";
import { NEXA_FLOATING_ACTION_BUTTON } from "./floating-action-button";

type Args = {
  label: string;
  color: FabColor;
  size: FabSize;
  placement: FabPlacement;
  position: FabPosition;
  extended: boolean;
};
const moduleMetadata = { imports: [NEXA_FLOATING_ACTION_BUTTON] };
const inputs = `[size]="size" [placement]="placement" [position]="position" [extended]="extended"`;
const icon = (d: string, attribute = "") =>
  `<svg ${attribute} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}" /></svg>`;

const meta: Meta<Args> = {
  title: "Components/Floating action button",
  args: {
    label: "New note",
    color: "primary",
    size: "md",
    placement: "bottom-end",
    position: "fixed",
    extended: false,
  },
  argTypes: {
    color: { control: "inline-radio", options: FAB_COLORS },
    size: { control: "inline-radio", options: FAB_SIZES },
    placement: { control: "select", options: FAB_PLACEMENTS },
  },
  render: (args) => ({
    props: { ...args, last: "nothing yet" },
    moduleMetadata,
    template: `<p>You pressed: {{ last }}</p>
      <nexa-floating-action-button [label]="label" [color]="color" ${inputs} (pressed)="last = label" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const OneAction: Story = {};
export const WithText: Story = { args: { extended: true } };
/** Press it, or use the arrow keys. */
export const MoreActions: Story = {
  args: { label: "Add" },
  render: (args) => ({
    props: { ...args, last: "nothing yet" },
    moduleMetadata,
    template: `<p>You pressed: {{ last }}</p>
      <nexa-floating-action-button [label]="label" [color]="color" ${inputs}>
        <button nexaFabAction (click)="last = 'Photo'">${icon("M3 6h18v13H3zM8 12h.01M21 16l-5-5-8 8")}Photo</button>
        <button nexaFabAction (click)="last = 'File'">${icon("M14 3H6v18h12V7zM14 3v4h4")}File</button>
        <button nexaFabAction (click)="last = 'Note'">${icon("M4 20h4L19 9l-4-4L4 16zM13 7l4 4")}Note</button>
      </nexa-floating-action-button>`,
  }),
};
export const Colors: Story = {
  args: { position: "static" },
  render: (args) => ({
    props: { ...args, colors: FAB_COLORS },
    moduleMetadata,
    template: `<div style="display: flex; gap: 20px; align-items: center">
      @for (c of colors; track c) { <nexa-floating-action-button [label]="c" [color]="c" ${inputs} /> }
      <nexa-floating-action-button label="Your own icon" [color]="color" ${inputs}>
        ${icon("M19 12H5M11 18l-6-6 6-6", "nexaFabIcon")}
      </nexa-floating-action-button>
    </div>`,
  }),
};
