import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  EMPTY_STATE_ALIGNS,
  EMPTY_STATE_KINDS,
  EMPTY_STATE_SIZES,
  EMPTY_STATE_VARIANTS,
} from "@nexa-ui/core";
import { useState } from "react";
import { Button } from "../button/button";
import { Input } from "../input/input";
import { List, ListItem } from "../list/list";
import { EmptyState } from "./empty-state";

const meta = {
  title: "Components/EmptyState",
  component: EmptyState,
  args: {
    title: "No projects yet",
    children: "Projects keep your files and people together.",
    action: <Button>New project</Button>,
  },
  argTypes: {
    kind: { control: "select", options: EMPTY_STATE_KINDS },
    variant: { control: "select", options: EMPTY_STATE_VARIANTS },
    size: { control: "select", options: EMPTY_STATE_SIZES },
    align: { control: "select", options: EMPTY_STATE_ALIGNS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
const grid = { display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" };
export const Kinds: Story = {
  render: () => (
    <div style={grid}>
      {EMPTY_STATE_KINDS.map((kind) => (
        <EmptyState key={kind} kind={kind} title={kind} variant="outline">
          The icon belongs to the kind.
        </EmptyState>
      ))}
    </div>
  ),
};
export const Variants: Story = {
  render: () => (
    <div style={grid}>
      {EMPTY_STATE_VARIANTS.map((variant) => (
        <EmptyState key={variant} variant={variant} title={variant}>
          Nothing here.
        </EmptyState>
      ))}
    </div>
  ),
};
export const Sizes: Story = {
  render: () => (
    <div style={grid}>
      {EMPTY_STATE_SIZES.map((size) => (
        <EmptyState
          key={size}
          size={size}
          variant="outline"
          title={size}
          action={<Button size="sm">Add</Button>}
        >
          Nothing here.
        </EmptyState>
      ))}
    </div>
  ),
};
export const OwnIcon: Story = { args: { icon: <span style={{ fontSize: 48 }}>🎈</span> } };
export const NoIcon: Story = { args: { icon: false, align: "start" } };

const FRUIT = ["Apple", "Banana", "Cherry"];
function SearchDemo() {
  const [query, setQuery] = useState("kiwi");
  const found = FRUIT.filter((name) => name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
      <Input label="Fruit" value={query} onValueChange={setQuery} />
      {found.length > 0 ? (
        <List>
          {found.map((name) => (
            <ListItem key={name}>{name}</ListItem>
          ))}
        </List>
      ) : (
        <EmptyState
          kind="search"
          size="sm"
          title="Nothing found"
          announce
          action={
            <Button size="sm" variant="secondary" onClick={() => setQuery("")}>
              Show all
            </Button>
          }
        >
          There is no fruit called “{query}”.
        </EmptyState>
      )}
    </div>
  );
}
export const SearchResults: Story = { render: () => <SearchDemo /> };
