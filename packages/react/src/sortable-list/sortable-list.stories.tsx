import { SORTABLE_HANDLES, SORTABLE_LAYOUTS, SORTABLE_SIZES, SURFACE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../badge/badge";
import { SortableList } from "./sortable-list";

const TASKS = [
  { value: "design", label: "Design", description: "Two weeks" },
  { value: "build", label: "Build", description: "Four weeks" },
  { value: "test", label: "Test", description: "One week" },
  { value: "launch", label: "Launch", description: "One day" },
];

const meta = {
  title: "Components/SortableList",
  component: SortableList,
  args: {
    "aria-label": "Steps",
    defaultItems: TASKS,
    size: "md",
    layout: "list",
    handle: "start",
    variant: "filled",
    bordered: false,
    disabled: false,
    numbered: false,
    removable: false,
    moveButtons: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: SORTABLE_SIZES },
    layout: { control: "inline-radio", options: SORTABLE_LAYOUTS },
    handle: { control: "inline-radio", options: SORTABLE_HANDLES },
    variant: { control: "select", options: SURFACE_VARIANTS },
  },
  render: (args) => (
    <div style={{ width: 420, maxWidth: "100%" }}>
      <SortableList {...args} />
    </div>
  ),
} satisfies Meta<typeof SortableList>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Drag the dots. Or: Tab to them, Space, arrow keys, Space. */
export const Default: Story = {};
export const NumberedWithButtons: Story = {
  args: { numbered: true, moveButtons: true, removable: true },
};
/** On a touch screen, hold a row for a moment. */
export const WholeRow: Story = { args: { handle: "none" } };
export const Grid: Story = {
  parameters: { layout: "padded" },
  args: { layout: "grid", columns: 3, variant: "elevated" },
  render: (args) => <SortableList {...args} />,
};
export const YourOwnRows: Story = {
  args: {
    renderItem: (item, index) => (
      <span style={{ display: "flex", justifyContent: "space-between" }}>
        {item.label}
        {index === 0 && <Badge color="success">First</Badge>}
      </span>
    ),
  },
};
/** "Launch" stays where it is. */
export const OneThatDoesNotMove: Story = {
  args: { defaultItems: TASKS.map((item) => ({ ...item, disabled: item.value === "launch" })) },
};
