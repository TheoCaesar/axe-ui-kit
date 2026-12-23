import { signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  TREE_EXPAND_TRIGGERS,
  TREE_SELECTIONS,
  TREE_SIZES,
  type TreeExpandTrigger,
  type TreeItemInput,
  type TreeSelection,
  type TreeSize,
} from "@nexa-ui/core";
import { NexaInput } from "../input/input";
import { NEXA_TREE_VIEW } from "./tree-view";

const FOLDER = "M3 6h6l2 2h10v11H3z";
const FOLDER_OPEN = "M3 19V6h6l2 2h8v3M3 19l3-8h16l-3 8z";
const FILE = "M14 3H6v18h12V7zM14 3v4h4";
const files: readonly TreeItemInput[] = [
  {
    value: "src",
    label: "src",
    icon: FOLDER,
    openIcon: FOLDER_OPEN,
    children: [
      {
        value: "components",
        label: "components",
        icon: FOLDER,
        openIcon: FOLDER_OPEN,
        children: [
          { value: "button", label: "Button.tsx", icon: FILE },
          { value: "card", label: "Card.tsx", icon: FILE },
          { value: "dialog", label: "Dialog.tsx", icon: FILE },
        ],
      },
      { value: "app", label: "App.tsx", icon: FILE },
      { value: "main", label: "main.tsx", icon: FILE, disabled: true },
    ],
  },
  {
    value: "public",
    label: "public",
    icon: FOLDER,
    openIcon: FOLDER_OPEN,
    children: [{ value: "logo", label: "logo.svg", icon: FILE }],
  },
  { value: "package", label: "package.json", icon: FILE },
  { value: "readme", label: "README.md", icon: FILE },
];
const regions: readonly TreeItemInput[] = [
  {
    value: "eu",
    label: "Europe",
    description: "3 countries",
    children: [
      { value: "nl", label: "Netherlands" },
      { value: "fr", label: "France" },
      { value: "es", label: "Spain", disabled: true },
    ],
  },
  {
    value: "af",
    label: "Africa",
    description: "2 countries",
    children: [
      { value: "ke", label: "Kenya" },
      { value: "gh", label: "Ghana" },
    ],
  },
];
const archive: readonly TreeItemInput[] = [
  { value: "2026", label: "2026", lazy: true },
  { value: "2025", label: "2025", lazy: true },
  { value: "broken", label: "Always fails", lazy: true },
];
const load = (item: TreeItemInput) =>
  new Promise<TreeItemInput[]>((resolve, reject) =>
    setTimeout(() => {
      if (item.value === "broken") reject(new Error("offline"));
      else resolve(["Spring", "Autumn"].map((label) => ({ value: item.value + label, label })));
    }, 800),
  );

interface Args {
  size: TreeSize;
  selection: TreeSelection;
  expandOn: TreeExpandTrigger;
  guides: boolean;
  checkable: boolean;
  selected: readonly string[];
}
const imports = [...NEXA_TREE_VIEW, NexaInput];

const meta: Meta<Args> = {
  title: "Components/TreeView",
  args: {
    size: "md",
    selection: "single",
    expandOn: "row",
    guides: false,
    checkable: false,
    selected: ["app"],
  },
  argTypes: {
    size: { control: "inline-radio", options: TREE_SIZES },
    selection: { control: "inline-radio", options: TREE_SELECTIONS },
    expandOn: { control: "inline-radio", options: TREE_EXPAND_TRIGGERS },
    selected: { control: false },
  },
  render: (args) => ({
    props: { ...args, files, open: ["src", "components"] },
    moduleMetadata: { imports },
    template: `<nexa-tree-view
      style="width: min(320px, 80vw)"
      ariaLabel="Files"
      [items]="files"
      [expanded]="open"
      [selected]="selected"
      [size]="size"
      [selection]="selection"
      [expandOn]="expandOn"
      [guides]="guides"
      [checkable]="checkable"
    />`,
  }),
};
export default meta;
type Story = StoryObj<Args>;

const show = (template: string, props: Record<string, unknown>): Story => ({
  render: () => ({ props, moduleMetadata: { imports }, template }),
});

export const Playground: Story = {};

export const Guides: Story = { args: { guides: true } };

export const Sizes: Story = show(
  `<div style="display: flex; flex-wrap: wrap; gap: 24px">
    @for (size of sizes; track size) {
      <nexa-tree-view style="width: 220px" [ariaLabel]="size" [size]="size" [items]="files" [expanded]="['src']" />
    }
  </div>`,
  { sizes: TREE_SIZES, files },
);

/** Ctrl+click adds one, Shift+click selects everything up to there. */
export const Several: Story = { args: { selection: "multiple", selected: ["button", "card"] } };

export const Checkboxes: Story = show(
  `<nexa-tree-view
    style="width: min(320px, 80vw)"
    ariaLabel="Regions"
    checkable
    [items]="regions"
    [expanded]="['eu', 'af']"
    [checked]="['nl']"
  />`,
  { regions },
);

export const Search: Story = show(
  `<div style="width: min(320px, 80vw); display: grid; gap: 12px; min-height: 200px; align-content: start">
    <nexa-input ariaLabel="Search files" [(value)]="query" />
    <nexa-tree-view ariaLabel="Files" [items]="files" [query]="query()" />
  </div>`,
  { files, query: signal("dia") },
);

export const FetchedRows: Story = show(
  `<nexa-tree-view style="width: min(320px, 80vw)" ariaLabel="Archive" [items]="archive" [loadChildren]="load" />`,
  { archive, load },
);

export const OwnRows: Story = show(
  `<nexa-tree-view style="width: min(320px, 80vw)" ariaLabel="Regions" [items]="regions" [expanded]="['eu']">
    <ng-template nexaTreeItem let-item let-node="node">
      <span style="display: flex; justify-content: space-between">
        {{ item.label }}
        <small>{{ node.expandable ? item.children?.length : item.value.toUpperCase() }}</small>
      </span>
    </ng-template>
  </nexa-tree-view>`,
  { regions },
);
