import { TREE_EXPAND_TRIGGERS, TREE_SELECTIONS, TREE_SIZES, type TreeItemInput } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Input } from "../input/input";
import { TreeView } from "./tree-view";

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
const width = { width: "min(320px, 80vw)" };

const load = (item: TreeItemInput) =>
  new Promise<TreeItemInput[]>((resolve, reject) =>
    setTimeout(() => {
      if (item.value === "broken") reject(new Error("offline"));
      else resolve(["Spring", "Autumn"].map((label) => ({ value: item.value + label, label })));
    }, 800),
  );

const meta = {
  title: "Components/TreeView",
  component: TreeView,
  args: {
    "aria-label": "Files",
    items: files,
    defaultExpanded: ["src", "components"],
    defaultSelected: ["app"],
    size: "md",
    selection: "single",
    expandOn: "row",
    guides: false,
    checkable: false,
    style: width,
  },
  argTypes: {
    size: { control: "inline-radio", options: TREE_SIZES },
    selection: { control: "inline-radio", options: TREE_SELECTIONS },
    expandOn: { control: "inline-radio", options: TREE_EXPAND_TRIGGERS },
  },
} satisfies Meta<typeof TreeView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Guides: Story = { args: { guides: true } };

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
      {TREE_SIZES.map((size) => (
        <TreeView
          key={size}
          aria-label={size}
          size={size}
          items={files}
          defaultExpanded={["src"]}
          style={{ width: 220 }}
        />
      ))}
    </div>
  ),
};

/** Ctrl+click adds one, Shift+click selects everything up to there. */
export const Several: Story = { args: { selection: "multiple", defaultSelected: ["button", "card"] } };

export const Checkboxes: Story = {
  render: () => (
    <TreeView
      aria-label="Regions"
      items={regions}
      checkable
      defaultExpanded={["eu", "af"]}
      defaultChecked={["nl"]}
      style={width}
    />
  ),
};

function SearchDemo() {
  const [query, setQuery] = useState("dia");
  return (
    <div style={{ ...width, display: "grid", gap: 12, minHeight: 200, alignContent: "start" }}>
      <Input aria-label="Search files" value={query} onChange={(event) => setQuery(event.target.value)} />
      <TreeView aria-label="Files" items={files} query={query} />
    </div>
  );
}
export const Search: Story = { render: () => <SearchDemo /> };

export const FetchedRows: Story = {
  render: () => <TreeView aria-label="Archive" items={archive} loadChildren={load} style={width} />,
};

export const OwnRows: Story = {
  render: () => (
    <TreeView
      aria-label="Regions"
      items={regions}
      defaultExpanded={["eu"]}
      style={width}
      renderItem={(item, node) => (
        <span style={{ display: "flex", justifyContent: "space-between" }}>
          {item.label}
          <small>{node.expandable ? item.children?.length : item.value.toUpperCase()}</small>
        </span>
      )}
    />
  ),
};
