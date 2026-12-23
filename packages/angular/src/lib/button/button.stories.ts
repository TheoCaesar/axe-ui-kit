import { BUTTON_COLORS, BUTTON_SIZES, BUTTON_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaTooltip } from "../tooltip/tooltip";
import { NexaButton } from "./button";

type Args = {
  label: string;
  variant: (typeof BUTTON_VARIANTS)[number];
  color?: (typeof BUTTON_COLORS)[number];
  size: (typeof BUTTON_SIZES)[number];
  disabled: boolean;
  loading: boolean;
};

const meta: Meta<Args> = {
  title: "Components/Button",
  args: { label: "Button", variant: "primary", size: "md", disabled: false, loading: false },
  argTypes: {
    variant: { control: "select", options: BUTTON_VARIANTS },
    color: { control: "select", options: BUTTON_COLORS },
    size: { control: "select", options: BUTTON_SIZES },
  },
  // Stories render a real <button nexaButton>, the way apps use it.
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaButton] },
    template: `<button nexaButton [variant]="variant" [color]="color" [size]="size" [disabled]="disabled" [loading]="loading">{{ label }}</button>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Danger: Story = { args: { variant: "danger" } };
export const Loading: Story = { args: { loading: true, label: "Saving" } };
export const Disabled: Story = { args: { disabled: true } };

const imports = [NexaButton, NexaTooltip];
const row = "display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem";
const icon = (d: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}" /></svg>`;
const check = icon("M5 13l4 4L19 7");
const pencil = icon("M4 20h4L19 9l-4-4L4 16v4z");
const bin = icon("M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13");

/** Colour says it faster, but not to everybody. The text has to be clear by itself. */
export const Colors: Story = {
  render: () => ({
    props: { colors: BUTTON_COLORS },
    moduleMetadata: { imports },
    template: `
      @for (variant of ["primary", "secondary", "ghost"]; track variant) {
        <div style="${row}">
          @for (color of colors; track color) {
            <button nexaButton [variant]="$any(variant)" [color]="color">{{ color }}</button>
          }
        </div>
      }`,
  }),
};

export const WithIcon: Story = {
  render: () => ({
    props: { sizes: BUTTON_SIZES },
    moduleMetadata: { imports },
    template: `
      <div style="${row}">
        @for (size of sizes; track size) {
          <button nexaButton [size]="size" color="success">${check} Approve</button>
        }
      </div>`,
  }),
};

/** The tooltip is also the name for screen readers. */
export const IconOnly: Story = {
  render: () => ({
    props: { sizes: BUTTON_SIZES },
    moduleMetadata: { imports },
    template: `
      @for (size of sizes; track size) {
        <div style="${row}">
          <button nexaButton iconOnly [size]="size" color="success" nexaTooltip="Approve" tooltipRelationship="label">${check}</button>
          <button nexaButton iconOnly [size]="size" variant="secondary" nexaTooltip="Edit" tooltipRelationship="label">${pencil}</button>
          <button nexaButton iconOnly [size]="size" variant="ghost" color="danger" nexaTooltip="Delete" tooltipRelationship="label">${bin}</button>
          <button nexaButton iconOnly loading [size]="size" aria-label="Saving">${check}</button>
          <button nexaButton [size]="size">As high as text</button>
        </div>
      }`,
  }),
};
