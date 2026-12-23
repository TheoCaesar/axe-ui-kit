import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  FLOATING_PLACEMENTS,
  TOOLTIP_SIZES,
  TOOLTIP_VARIANTS,
  type FloatingPlacement,
  type TooltipSize,
  type TooltipVariant,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaTooltip } from "./tooltip";

type Args = {
  content: string;
  placement: FloatingPlacement;
  variant: TooltipVariant;
  size: TooltipSize;
  arrow: boolean;
  interactive: boolean;
  disabled: boolean;
  openDelay: number;
  closeDelay: number;
};
const imports = [NexaTooltip, NexaButton];

const meta: Meta<Args> = {
  title: "Components/Tooltip",
  args: {
    content: "Saves your work (Ctrl+S)",
    placement: "top",
    variant: "inverse",
    size: "md",
    arrow: true,
    interactive: true,
    disabled: false,
    openDelay: 500,
    closeDelay: 120,
  },
  argTypes: {
    placement: { control: "select", options: FLOATING_PLACEMENTS },
    variant: { control: "inline-radio", options: TOOLTIP_VARIANTS },
    size: { control: "inline-radio", options: TOOLTIP_SIZES },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaTooltip]="content" [tooltipPlacement]="placement" [tooltipVariant]="variant"
        [tooltipSize]="size" [tooltipArrow]="arrow" [tooltipInteractive]="interactive" [tooltipDisabled]="disabled"
        [tooltipOpenDelay]="openDelay" [tooltipCloseDelay]="closeDelay">Save</button>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Surface: Story = { args: { variant: "surface" } };
export const Small: Story = { args: { size: "sm" } };
export const WithoutArrow: Story = { args: { arrow: false } };

export const Placements: Story = {
  render: () => ({
    props: { placements: FLOATING_PLACEMENTS },
    moduleMetadata: { imports },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 9rem); gap: 12px">
        @for (placement of placements; track placement) {
          <button nexaButton variant="secondary" [nexaTooltip]="'On the ' + placement" [tooltipPlacement]="placement">
            {{ placement }}
          </button>
        }
      </div>`,
  }),
};

/** Move along the toolbar: the first tooltip waits, the next ones open at once. */
export const Toolbar: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <div style="display: flex; gap: 4px">
        @for (name of ["Bold", "Italic", "Underline"]; track name) {
          <button nexaButton variant="secondary" [nexaTooltip]="name" tooltipRelationship="label">{{ name[0] }}</button>
        }
      </div>`,
  }),
};

/** A disabled button sends no events, so the tooltip goes on a focusable span around it. */
export const OnDisabledButton: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <span tabindex="0" style="display: inline-block" nexaTooltip="You need edit rights to publish">
        <button nexaButton disabled>Publish</button>
      </span>`,
  }),
};

export const RichContent: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaTooltip]="rich" tooltipVariant="surface">Status</button>
      <ng-template #rich>Last saved <b>2 minutes ago</b></ng-template>`,
  }),
};

export const TwoWayBinding: Story = {
  render: () => ({
    props: { open: false },
    moduleMetadata: { imports },
    template: `
      <div style="display: grid; gap: 40px; justify-items: center">
        <button nexaButton variant="secondary" nexaTooltip="Controlled by the button below" [(tooltipOpen)]="open">
          Target
        </button>
        <button nexaButton (click)="open = !open">{{ open ? "Hide" : "Show" }} the tooltip</button>
      </div>`,
  }),
};
