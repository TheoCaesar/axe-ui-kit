import { TREE_EXPAND_TRIGGERS, TREE_SELECTIONS, TREE_SIZES } from "@nexa-ui/core";
import { TreeView } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

const files = [
  {
    value: "src",
    label: "src",
    icon: "M3 6h6l2 2h10v11H3z",
    children: [
      { value: "app", label: "App.tsx", icon: "M14 3H6v18h12V7zM14 3v4h4" },
      { value: "button", label: "Button.tsx", icon: "M14 3H6v18h12V7zM14 3v4h4" },
      { value: "secrets", label: "secrets.ts", icon: "M14 3H6v18h12V7zM14 3v4h4", disabled: true },
    ],
  },
  {
    value: "public",
    label: "public",
    icon: "M3 6h6l2 2h10v11H3z",
    children: [{ value: "logo", label: "logo.svg", icon: "M14 3H6v18h12V7zM14 3v4h4" }],
  },
  { value: "readme", label: "README.md", icon: "M14 3H6v18h12V7zM14 3v4h4" },
];

export default {
  controls: {
    size: oneOf(TREE_SIZES, "md"),
    guides: bool(),
    checkable: bool(),
    cascade: bool(true),
    selection: oneOf(TREE_SELECTIONS),
    expandOn: oneOf(TREE_EXPAND_TRIGGERS, "row"),
    query: text(""),
  },
  render: (props) => (
    <TreeView
      aria-label="Files"
      items={files}
      defaultExpanded={["src"]}
      style={{ width: "min(20rem, 100%)", minHeight: "14rem" }}
      {...props}
    />
  ),
  react: (a) => `<TreeView aria-label="Files" items={files} defaultExpanded={["src"]}${a} />`,
  angular: (a) => `<nexa-tree-view ariaLabel="Files" [items]="files" [(expanded)]="expanded"${a} />`,
} satisfies PlaygroundSpec;
