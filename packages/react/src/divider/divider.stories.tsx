import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  DIVIDER_INSETS,
  DIVIDER_LABEL_POSITIONS,
  DIVIDER_ORIENTATIONS,
  DIVIDER_SIZES,
  DIVIDER_SPACINGS,
  DIVIDER_VARIANTS,
} from "@nexa-ui/core";
import { Divider } from "./divider";

const meta = {
  title: "Components/Divider",
  component: Divider,
  argTypes: {
    orientation: { control: "select", options: DIVIDER_ORIENTATIONS },
    variant: { control: "select", options: DIVIDER_VARIANTS },
    size: { control: "select", options: DIVIDER_SIZES },
    spacing: { control: "select", options: DIVIDER_SPACINGS },
    inset: { control: "select", options: DIVIDER_INSETS },
    labelPosition: { control: "select", options: DIVIDER_LABEL_POSITIONS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Matrix: Story = {
  render: () => (
    <div>
      {DIVIDER_VARIANTS.map((variant) =>
        DIVIDER_SIZES.map((size) => (
          <Divider key={variant + size} variant={variant} size={size} spacing="md">
            {variant} · {size}
          </Divider>
        )),
      )}
    </div>
  ),
};
export const WithLabel: Story = {
  render: () => (
    <div>
      {DIVIDER_LABEL_POSITIONS.map((position) => (
        <Divider key={position} labelPosition={position} spacing="md">
          {position}
        </Divider>
      ))}
    </div>
  ),
};
export const Inset: Story = {
  render: () => (
    <div style={{ border: "1px solid var(--nexa-color-border)" }}>
      {DIVIDER_INSETS.map((inset) => (
        <div key={inset}>
          <p style={{ margin: 12 }}>{inset}</p>
          <Divider inset={inset} />
        </div>
      ))}
    </div>
  ),
};
export const Vertical: Story = {
  render: () => (
    <div style={{ display: "flex", height: 80 }}>
      <span>One</span>
      <Divider orientation="vertical" spacing="md" />
      <span>Two</span>
      <Divider orientation="vertical" spacing="md">
        or
      </Divider>
      <span>Three</span>
    </div>
  ),
};
