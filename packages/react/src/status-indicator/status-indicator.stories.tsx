import { STATUS_INDICATOR_COLORS, STATUS_INDICATOR_SIZES, STATUS_INDICATOR_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusIndicator, type StatusIndicatorProps } from "./status-indicator";

const meta = {
  title: "Components/Status indicator",
  component: StatusIndicator,
  args: {
    children: "Online",
    color: "success",
    variant: "plain",
    size: "md",
    pulse: false,
    icon: false,
    hideLabel: false,
    bordered: false,
  },
  argTypes: {
    color: { control: "select", options: STATUS_INDICATOR_COLORS },
    variant: { control: "inline-radio", options: STATUS_INDICATOR_VARIANTS },
    size: { control: "inline-radio", options: STATUS_INDICATOR_SIZES },
    icon: { control: "boolean" },
  },
} satisfies Meta<StatusIndicatorProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Something that is going on right now. */
export const Pulse: Story = { args: { pulse: true, children: "Live" } };
const texts = {
  neutral: "Draft",
  primary: "In review",
  accent: "Planned",
  success: "Online",
  warning: "Slow",
  danger: "Down",
  info: "Updating",
};
export const DotsAndIcons: Story = {
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, auto)", gap: "14px 28px" }}>
      {STATUS_INDICATOR_COLORS.flatMap((color) =>
        STATUS_INDICATOR_VARIANTS.flatMap((variant) =>
          [false, true].map((icon) => (
            <span key={`${color}${variant}${icon}`}>
              <StatusIndicator {...args} color={color} variant={variant} icon={icon}>
                {texts[color]}
              </StatusIndicator>
            </span>
          )),
        ),
      )}
    </div>
  ),
};
