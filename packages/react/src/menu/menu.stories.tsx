import { FLOATING_PLACEMENTS, MENU_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  ContextMenuTrigger,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  type MenuContentProps,
} from "./menu";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d={d} />
  </svg>
);
const pencil = "M4 20h4L19 9l-4-4L4 16v4z";
const copy = "M9 9h11v11H9zM5 15H4V4h11v1";
const bin = "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13";

const meta = {
  title: "Components/Menu",
  component: MenuContent,
  args: { placement: "bottom-start", size: "md", loop: true, matchTriggerWidth: false },
  argTypes: {
    placement: { control: "select", options: FLOATING_PLACEMENTS },
    size: { control: "inline-radio", options: MENU_SIZES },
  },
  render: (args) => (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuContent {...args}>
        <MenuItem icon={<Icon d={pencil} />} shortcut="Ctrl+E">
          Edit
        </MenuItem>
        <MenuItem icon={<Icon d={copy} />} shortcut="Ctrl+D">
          Duplicate
        </MenuItem>
        <MenuItem inset disabled>
          Archive
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={<Icon d={bin} />} color="danger">
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  ),
} satisfies Meta<MenuContentProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm" } };

/** Hover, click, Enter or arrow right opens a submenu; arrow left or Escape goes back. */
export const Submenus: Story = {
  render: () => (
    <Menu>
      <MenuTrigger>File</MenuTrigger>
      <MenuContent>
        <MenuItem>New</MenuItem>
        <MenuSub>
          <MenuSubTrigger>Open recent</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem>report.pdf</MenuItem>
            <MenuItem>budget.xlsx</MenuItem>
            <MenuSub>
              <MenuSubTrigger>Older</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem>notes-2024.md</MenuItem>
                <MenuItem>notes-2023.md</MenuItem>
              </MenuSubContent>
            </MenuSub>
          </MenuSubContent>
        </MenuSub>
        <MenuItem>Save</MenuItem>
        <MenuItem>Print</MenuItem>
      </MenuContent>
    </Menu>
  ),
};

function OptionsDemo() {
  const [grid, setGrid] = useState(true);
  const [sort, setSort] = useState<string>("name");
  return (
    <>
      <p>
        grid: {String(grid)}, sort: {sort}
      </p>
      <Menu>
        <MenuTrigger variant="secondary">View</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
            Show grid
          </MenuCheckboxItem>
          <MenuCheckboxItem defaultChecked={false}>Show rulers</MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup label="Sort by" value={sort} onValueChange={setSort}>
            <MenuRadioItem value="name">Name</MenuRadioItem>
            <MenuRadioItem value="date">Date</MenuRadioItem>
            <MenuRadioItem value="size">Size</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
    </>
  );
}
/** These items keep the menu open, so several settings can be changed. */
export const CheckboxAndRadioItems: Story = { render: () => <OptionsDemo /> };

export const GroupsAndLinks: Story = {
  render: () => (
    <Menu>
      <MenuTrigger>Help</MenuTrigger>
      <MenuContent>
        <MenuGroup label="Learn">
          <MenuItem href="https://react.dev" target="_blank" rel="noreferrer">
            React docs
          </MenuItem>
          <MenuItem href="https://storybook.js.org" target="_blank" rel="noreferrer">
            Storybook docs
          </MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuGroup label="Support">
          <MenuItem>Report a bug</MenuItem>
        </MenuGroup>
      </MenuContent>
    </Menu>
  ),
};

/** Right-click in the box (long press on a touch screen). */
export const ContextMenu: Story = {
  render: () => (
    <Menu>
      <ContextMenuTrigger
        tabIndex={0}
        style={{
          display: "grid",
          placeItems: "center",
          width: 320,
          height: 180,
          border: "2px dashed #94a3b8",
        }}
      >
        Right-click here
      </ContextMenuTrigger>
      <MenuContent aria-label="Canvas">
        <MenuItem>Paste</MenuItem>
        <MenuItem>Select all</MenuItem>
        <MenuSub>
          <MenuSubTrigger>Zoom</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem>50%</MenuItem>
            <MenuItem>100%</MenuItem>
          </MenuSubContent>
        </MenuSub>
      </MenuContent>
    </Menu>
  ),
};

/** Scrolls when it is taller than the screen. Type "item 4" to jump. */
export const LongList: Story = {
  render: () => (
    <Menu>
      <MenuTrigger>Many items</MenuTrigger>
      <MenuContent>
        {Array.from({ length: 60 }, (_, i) => (
          <MenuItem key={i}>Item {i + 1}</MenuItem>
        ))}
      </MenuContent>
    </Menu>
  ),
};
