import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  MORE_BUTTON_ORIENTATIONS,
  type ButtonSize,
  type ButtonVariant,
  type MoreButtonOrientation,
} from "@nexa-ui/core";
import { NEXA_MENU } from "../menu/menu";
import { NEXA_UTILITY_BUTTONS } from "./utility-buttons";

type Args = { variant: ButtonVariant; size: ButtonSize; orientation: MoreButtonOrientation };
const moduleMetadata = { imports: [NEXA_MENU, NEXA_UTILITY_BUTTONS] };
const inputs = `[variant]="variant" [size]="size"`;

const meta: Meta<Args> = {
  title: "Components/Utility buttons",
  args: { variant: "secondary", size: "md", orientation: "horizontal" },
  argTypes: {
    variant: { control: "inline-radio", options: BUTTON_VARIANTS },
    size: { control: "inline-radio", options: BUTTON_SIZES },
    orientation: { control: "inline-radio", options: MORE_BUTTON_ORIENTATIONS },
  },
};

export default meta;
type Story = StoryObj<Args>;

/** Three dots that open a Menu. */
export const More: Story = {
  render: (args) => ({
    props: { ...args, last: "nothing yet" },
    moduleMetadata,
    template: `<div style="display: grid; gap: 12px; justify-items: center">
      <button nexaMoreButton label="More actions" ${inputs} [orientation]="orientation" [nexaMenuTrigger]="menu"></button>
      <nexa-menu #menu placement="bottom-end">
        <button nexaMenuItem (click)="last = 'Rename'">Rename</button>
        <button nexaMenuItem (click)="last = 'Duplicate'">Duplicate</button>
        <nexa-menu-separator />
        <button nexaMenuItem color="danger" (click)="last = 'Delete'">Delete</button>
      </nexa-menu>
      <span>You chose: {{ last }}</span>
    </div>`,
  }),
};
/** A button goes one page back; a link goes to the page you say. */
export const Back: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<div style="display: flex; gap: 12px">
      <button nexaBackButton ${inputs}></button>
      <button nexaBackButton iconOnly ${inputs}></button>
      <a nexaBackButton href="#orders" ${inputs}>All orders</a>
    </div>`,
  }),
};
export const Close: Story = {
  render: (args) => ({
    props: { ...args, open: true },
    moduleMetadata,
    template: `@if (open) {
      <div style="display: flex; gap: 24px; align-items: center; padding: 12px 12px 12px 20px; border-radius: var(--nexa-radius-lg); background: var(--nexa-color-panel)">
        A box of your own
        <button nexaCloseButton label="Close the box" ${inputs} (click)="open = false"></button>
      </div>
    } @else {
      <button (click)="open = true">Show the box again</button>
    }`,
  }),
};
