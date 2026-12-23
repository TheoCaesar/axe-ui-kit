import {
  BREADCRUMB_COLLAPSE_MODES,
  BREADCRUMB_OVERFLOWS,
  BREADCRUMB_SEPARATORS,
  BREADCRUMB_SIZES,
  BREADCRUMB_UNDERLINES,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumb } from "./breadcrumb";

const items = [
  { label: "Home", href: "#home" },
  { label: "Shop", href: "#shop" },
  { label: "Clothing", href: "#clothing" },
  { label: "Shoes", href: "#shoes" },
  { label: "Running shoes", href: "#running" },
  { label: "Runner 3" },
];

const meta = {
  title: "Components/Breadcrumb",
  parameters: { layout: "padded" },
  component: Breadcrumb,
  args: { items, separator: "chevron", size: "md", overflow: "wrap", underline: "hover", maxItems: 0 },
  argTypes: {
    separator: { control: "select", options: BREADCRUMB_SEPARATORS },
    size: { control: "inline-radio", options: BREADCRUMB_SIZES },
    overflow: { control: "inline-radio", options: BREADCRUMB_OVERFLOWS },
    underline: { control: "inline-radio", options: BREADCRUMB_UNDERLINES },
    collapseMode: { control: "inline-radio", options: BREADCRUMB_COLLAPSE_MODES },
  },
} satisfies Meta<typeof Breadcrumb>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Separators: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      {BREADCRUMB_SEPARATORS.map((separator) => (
        <Breadcrumb
          key={separator}
          items={items.slice(0, 4)}
          separator={separator}
          labels={{ nav: separator }}
        />
      ))}
      <Breadcrumb items={items.slice(0, 4)} separator="›" labels={{ nav: "Own text" }} />
    </div>
  ),
};

export const HiddenPages: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <Breadcrumb items={items} maxItems={4} labels={{ nav: "With a menu" }} />
      <Breadcrumb items={items} maxItems={4} collapseMode="expand" labels={{ nav: "In place" }} />
    </div>
  ),
};

/** Drag the corner of the boxes. */
export const LittleRoom: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      {BREADCRUMB_OVERFLOWS.map((overflow) => (
        <div
          key={overflow}
          style={{ width: 260, maxWidth: "100%", overflow: "hidden", resize: "horizontal" }}
        >
          <Breadcrumb items={items} overflow={overflow} labels={{ nav: overflow }} />
        </div>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <Breadcrumb
      items={[
        { label: "Home", href: "#home", icon: "M3 11l9-8 9 8M5 9.5V21h14V9.5", iconOnly: true },
        { label: "Files", href: "#files", icon: "M14 3H6v18h12V7zM14 3v4h4" },
        { label: "Old", href: "#old", disabled: true },
        { label: "Report" },
      ]}
    />
  ),
};
