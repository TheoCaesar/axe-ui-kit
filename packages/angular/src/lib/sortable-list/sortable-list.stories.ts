import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { SORTABLE_HANDLES, SORTABLE_LAYOUTS, SORTABLE_SIZES, SURFACE_VARIANTS } from "@nexa-ui/core";
import { NexaBadge } from "../badge/badge";
import { show } from "../finance/finance-story";
import { NEXA_SORTABLE_LIST } from "./sortable-list";

const TASKS = [
  { value: "design", label: "Design", description: "Two weeks" },
  { value: "build", label: "Build", description: "Four weeks" },
  { value: "test", label: "Test", description: "One week" },
  { value: "launch", label: "Launch", description: "One day" },
];
const imports = [NexaBadge, ...NEXA_SORTABLE_LIST];
const around = "width: 420px; max-width: 100%";

const meta: Meta = {
  title: "Components/SortableList",
  args: {
    ariaLabel: "Steps",
    items: TASKS,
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
  render: show("nexa-sortable-list", { imports, around }),
};
export default meta;
type Story = StoryObj;

/** Drag the dots. Or: Tab to them, Space, arrow keys, Space. */
export const Default: Story = {};
export const NumberedWithButtons: Story = { args: { numbered: true, moveButtons: true, removable: true } };
/** On a touch screen, hold a row for a moment. */
export const WholeRow: Story = { args: { handle: "none" } };
export const Grid: Story = {
  parameters: { layout: "padded" },
  args: { layout: "grid", columns: 3, variant: "elevated" },
  render: show("nexa-sortable-list", { imports }),
};
export const YourOwnRows: Story = {
  render: show("nexa-sortable-list", {
    imports,
    around,
    inside:
      '<ng-template nexaSortableItem let-item let-index="index"><span style="display: flex; justify-content: space-between">{{ item.label }} @if (index === 0) { <span nexaBadge color="success">First</span> }</span></ng-template>',
  }),
};
/** "Launch" stays where it is. */
export const OneThatDoesNotMove: Story = {
  args: { items: TASKS.map((item) => ({ ...item, disabled: item.value === "launch" })) },
};
