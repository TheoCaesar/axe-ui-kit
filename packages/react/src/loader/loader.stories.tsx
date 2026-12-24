import { LOADER_COLORS, LOADER_SIZES, LOADER_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import { Loader, type LoaderProps } from "./loader";

const meta = {
  title: "Components/Loader",
  component: Loader,
  args: { variant: "dots", size: "md", color: "primary", label: "Loading", showLabel: false },
  argTypes: {
    variant: { control: "inline-radio", options: LOADER_VARIANTS },
    size: { control: "inline-radio", options: LOADER_SIZES },
    color: { control: "select", options: LOADER_COLORS },
  },
} satisfies Meta<LoaderProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const VariantsAndSizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 24 }}>
      {LOADER_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "flex", gap: 32, alignItems: "center" }}>
          {LOADER_SIZES.map((size) => (
            <Loader key={size} {...args} variant={variant} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
};
export const WithText: Story = { args: { showLabel: true, label: "Anna is typing" } };
/** "current" takes the colour of the text around it. */
export const InAButton: Story = {
  args: { size: "sm", color: "current", label: "" },
  render: (args) => (
    <Button>
      Sending <Loader {...args} />
    </Button>
  ),
};
