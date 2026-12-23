import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FLOATING_PLACEMENTS, MENU_SIZES, type FloatingPlacement, type MenuSize } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_MENU } from "./menu";

type Args = { placement: FloatingPlacement; size: MenuSize; loop: boolean; matchTriggerWidth: boolean };
const imports = [NEXA_MENU, NexaButton];
const icon = (d: string) =>
  `<svg nexaMenuIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${d}" /></svg>`;

const meta: Meta<Args> = {
  title: "Components/Menu",
  args: { placement: "bottom-start", size: "md", loop: true, matchTriggerWidth: false },
  argTypes: {
    placement: { control: "select", options: FLOATING_PLACEMENTS },
    size: { control: "inline-radio", options: MENU_SIZES },
  },
  render: (args) => ({
    props: { ...args, last: "" },
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaMenuTrigger]="menu">Actions</button>
      <p>Last action: {{ last || "–" }}</p>
      <nexa-menu #menu [placement]="placement" [size]="size" [loop]="loop" [matchTriggerWidth]="matchTriggerWidth">
        <button nexaMenuItem shortcut="Ctrl+E" (click)="last = 'edit'">${icon("M4 20h4L19 9l-4-4L4 16v4z")} Edit</button>
        <button nexaMenuItem shortcut="Ctrl+D" (click)="last = 'duplicate'">
          ${icon("M9 9h11v11H9zM5 15H4V4h11v1")} Duplicate
        </button>
        <button nexaMenuItem inset disabled (click)="last = 'archive'">Archive</button>
        <nexa-menu-separator />
        <button nexaMenuItem color="danger" (click)="last = 'delete'">
          ${icon("M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13")} Delete
        </button>
      </nexa-menu>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm" } };

/** Hover, click, Enter or arrow right opens a submenu; arrow left or Escape goes back. */
export const Submenus: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaMenuTrigger]="file">File</button>
      <nexa-menu #file>
        <button nexaMenuItem>New</button>
        <button nexaMenuItem [nexaMenuTrigger]="recent">Open recent</button>
        <button nexaMenuItem>Save</button>
        <button nexaMenuItem>Print</button>
      </nexa-menu>
      <nexa-menu #recent>
        <button nexaMenuItem>report.pdf</button>
        <button nexaMenuItem>budget.xlsx</button>
        <button nexaMenuItem [nexaMenuTrigger]="older">Older</button>
      </nexa-menu>
      <nexa-menu #older>
        <button nexaMenuItem>notes-2024.md</button>
        <button nexaMenuItem>notes-2023.md</button>
      </nexa-menu>`,
  }),
};

/** These items keep the menu open, so several settings can be changed. */
export const CheckboxAndRadioItems: Story = {
  render: () => ({
    props: { grid: true, rulers: false, sort: "name" },
    moduleMetadata: { imports },
    template: `
      <p>grid: {{ grid }}, sort: {{ sort }}</p>
      <button nexaButton variant="secondary" [nexaMenuTrigger]="view">View</button>
      <nexa-menu #view>
        <button nexaMenuCheckboxItem [(checked)]="grid">Show grid</button>
        <button nexaMenuCheckboxItem [(checked)]="rulers">Show rulers</button>
        <nexa-menu-separator />
        <nexa-menu-group label="Sort by" nexaMenuRadioGroup [(value)]="sort">
          <button nexaMenuRadioItem value="name">Name</button>
          <button nexaMenuRadioItem value="date">Date</button>
          <button nexaMenuRadioItem value="size">Size</button>
        </nexa-menu-group>
      </nexa-menu>`,
  }),
};

export const GroupsAndLinks: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaMenuTrigger]="help">Help</button>
      <nexa-menu #help>
        <nexa-menu-group label="Learn">
          <a nexaMenuItem href="https://angular.dev" target="_blank" rel="noreferrer">Angular docs</a>
          <a nexaMenuItem href="https://storybook.js.org" target="_blank" rel="noreferrer">Storybook docs</a>
        </nexa-menu-group>
        <nexa-menu-separator />
        <nexa-menu-group label="Support"><button nexaMenuItem>Report a bug</button></nexa-menu-group>
      </nexa-menu>`,
  }),
};

/** Right-click in the box (long press on a touch screen). */
export const ContextMenu: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <div [nexaContextMenuTrigger]="canvas" tabindex="0"
        style="display: grid; place-items: center; width: 320px; height: 180px; border: 2px dashed #94a3b8">
        Right-click here
      </div>
      <nexa-menu #canvas ariaLabel="Canvas">
        <button nexaMenuItem>Paste</button>
        <button nexaMenuItem>Select all</button>
        <button nexaMenuItem [nexaMenuTrigger]="zoom">Zoom</button>
      </nexa-menu>
      <nexa-menu #zoom>
        <button nexaMenuItem>50%</button>
        <button nexaMenuItem>100%</button>
      </nexa-menu>`,
  }),
};

/** Scrolls when it is taller than the screen. Type "item 4" to jump. */
export const LongList: Story = {
  render: () => ({
    props: { items: Array.from({ length: 60 }, (_, i) => i + 1) },
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaMenuTrigger]="long">Many items</button>
      <nexa-menu #long>
        @for (n of items; track n) {
          <button nexaMenuItem>Item {{ n }}</button>
        }
      </nexa-menu>`,
  }),
};
