import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FLOATING_PLACEMENTS, MENU_SIZES, type FloatingPlacement, type MenuSize } from "@axe-ui/core";
import { AxeButton } from "../button/button";
import { AXE_MENU } from "./menu";

type Args = { placement: FloatingPlacement; size: MenuSize; loop: boolean; matchTriggerWidth: boolean };
const imports = [AXE_MENU, AxeButton];
const icon = (d: string) =>
  `<svg axeMenuIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${d}" /></svg>`;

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
      <button axeButton [axeMenuTrigger]="menu">Actions</button>
      <p>Last action: {{ last || "–" }}</p>
      <axe-menu #menu [placement]="placement" [size]="size" [loop]="loop" [matchTriggerWidth]="matchTriggerWidth">
        <button axeMenuItem shortcut="Ctrl+E" (click)="last = 'edit'">${icon("M4 20h4L19 9l-4-4L4 16v4z")} Edit</button>
        <button axeMenuItem shortcut="Ctrl+D" (click)="last = 'duplicate'">
          ${icon("M9 9h11v11H9zM5 15H4V4h11v1")} Duplicate
        </button>
        <button axeMenuItem inset disabled (click)="last = 'archive'">Archive</button>
        <axe-menu-separator />
        <button axeMenuItem color="danger" (click)="last = 'delete'">
          ${icon("M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13")} Delete
        </button>
      </axe-menu>`,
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
      <button axeButton [axeMenuTrigger]="file">File</button>
      <axe-menu #file>
        <button axeMenuItem>New</button>
        <button axeMenuItem [axeMenuTrigger]="recent">Open recent</button>
        <button axeMenuItem>Save</button>
        <button axeMenuItem>Print</button>
      </axe-menu>
      <axe-menu #recent>
        <button axeMenuItem>report.pdf</button>
        <button axeMenuItem>budget.xlsx</button>
        <button axeMenuItem [axeMenuTrigger]="older">Older</button>
      </axe-menu>
      <axe-menu #older>
        <button axeMenuItem>notes-2024.md</button>
        <button axeMenuItem>notes-2023.md</button>
      </axe-menu>`,
  }),
};

/** These items keep the menu open, so several settings can be changed. */
export const CheckboxAndRadioItems: Story = {
  render: () => ({
    props: { grid: true, rulers: false, sort: "name" },
    moduleMetadata: { imports },
    template: `
      <p>grid: {{ grid }}, sort: {{ sort }}</p>
      <button axeButton variant="secondary" [axeMenuTrigger]="view">View</button>
      <axe-menu #view>
        <button axeMenuCheckboxItem [(checked)]="grid">Show grid</button>
        <button axeMenuCheckboxItem [(checked)]="rulers">Show rulers</button>
        <axe-menu-separator />
        <axe-menu-group label="Sort by" axeMenuRadioGroup [(value)]="sort">
          <button axeMenuRadioItem value="name">Name</button>
          <button axeMenuRadioItem value="date">Date</button>
          <button axeMenuRadioItem value="size">Size</button>
        </axe-menu-group>
      </axe-menu>`,
  }),
};

export const GroupsAndLinks: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button axeButton [axeMenuTrigger]="help">Help</button>
      <axe-menu #help>
        <axe-menu-group label="Learn">
          <a axeMenuItem href="https://angular.dev" target="_blank" rel="noreferrer">Angular docs</a>
          <a axeMenuItem href="https://storybook.js.org" target="_blank" rel="noreferrer">Storybook docs</a>
        </axe-menu-group>
        <axe-menu-separator />
        <axe-menu-group label="Support"><button axeMenuItem>Report a bug</button></axe-menu-group>
      </axe-menu>`,
  }),
};

/** Right-click in the box (long press on a touch screen). */
export const ContextMenu: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <div [axeContextMenuTrigger]="canvas" tabindex="0"
        style="display: grid; place-items: center; width: 320px; height: 180px; border: 2px dashed #94a3b8">
        Right-click here
      </div>
      <axe-menu #canvas ariaLabel="Canvas">
        <button axeMenuItem>Paste</button>
        <button axeMenuItem>Select all</button>
        <button axeMenuItem [axeMenuTrigger]="zoom">Zoom</button>
      </axe-menu>
      <axe-menu #zoom>
        <button axeMenuItem>50%</button>
        <button axeMenuItem>100%</button>
      </axe-menu>`,
  }),
};

/** Scrolls when it is taller than the screen. Type "item 4" to jump. */
export const LongList: Story = {
  render: () => ({
    props: { items: Array.from({ length: 60 }, (_, i) => i + 1) },
    moduleMetadata: { imports },
    template: `
      <button axeButton [axeMenuTrigger]="long">Many items</button>
      <axe-menu #long>
        @for (n of items; track n) {
          <button axeMenuItem>Item {{ n }}</button>
        }
      </axe-menu>`,
  }),
};
