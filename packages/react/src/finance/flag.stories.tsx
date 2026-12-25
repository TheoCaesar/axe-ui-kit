import { FLAG_COUNTRIES, FLAG_SHAPES, FLAG_SIZES, getCountryName } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flag } from "./flag";

const meta = {
  title: "Finance/Flag",
  component: Flag,
  args: { country: "NL", size: "lg" },
  argTypes: {
    country: { control: "select", options: FLAG_COUNTRIES },
    size: { control: "select", options: FLAG_SIZES },
    shape: { control: "select", options: FLAG_SHAPES },
  },
} satisfies Meta<typeof Flag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Shapes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 16 }}>
      {FLAG_SHAPES.map((shape) => (
        <Flag key={shape} {...args} shape={shape} />
      ))}
    </div>
  ),
};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      {FLAG_SIZES.map((size) => (
        <Flag key={size} {...args} size={size} />
      ))}
    </div>
  ),
};
export const AllFlags: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(9rem, 1fr))", gap: 16 }}>
      {FLAG_COUNTRIES.map((country) => (
        <span key={country} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
          <Flag {...args} country={country} /> {getCountryName(country, "en")}
        </span>
      ))}
    </div>
  ),
};
/** A country without a drawing shows its letters. Give it a picture with `src`. */
export const NotInTheKit: Story = { args: { country: "XK" } };
