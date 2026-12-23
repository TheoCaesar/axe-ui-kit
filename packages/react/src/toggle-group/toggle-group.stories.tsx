import {
  TOGGLE_COLORS,
  TOGGLE_GROUP_ORIENTATIONS,
  TOGGLE_GROUP_SELECTIONS,
  TOGGLE_GROUP_VARIANTS,
  TOGGLE_SIZES,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./toggle-group";

const periods = ["Day", "Week", "Month"].map((label) => (
  <ToggleGroupItem key={label} value={label.toLowerCase()}>
    {label}
  </ToggleGroupItem>
));

const meta = {
  title: "Components/ToggleGroup",
  component: ToggleGroup,
  args: {
    "aria-label": "Period",
    defaultValue: ["week"],
    variant: "outline",
    color: "neutral",
    size: "md",
    children: periods,
  },
  argTypes: {
    variant: { control: "inline-radio", options: TOGGLE_GROUP_VARIANTS },
    color: { control: "inline-radio", options: TOGGLE_COLORS },
    size: { control: "inline-radio", options: TOGGLE_SIZES },
    orientation: { control: "inline-radio", options: TOGGLE_GROUP_ORIENTATIONS },
    selection: { control: "inline-radio", options: TOGGLE_GROUP_SELECTIONS },
    children: { control: false },
  },
} satisfies Meta<typeof ToggleGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      {TOGGLE_GROUP_VARIANTS.flatMap((variant) =>
        TOGGLE_COLORS.map((color) => (
          <ToggleGroup
            key={variant + color}
            aria-label={`${variant} ${color}`}
            variant={variant}
            color={color}
            defaultValue={["week"]}
            allowEmpty={false}
          >
            {periods}
          </ToggleGroup>
        )),
      )}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      {TOGGLE_SIZES.map((size) => (
        <ToggleGroup key={size} aria-label={size} size={size} defaultValue={["day"]}>
          {periods}
        </ToggleGroup>
      ))}
    </div>
  ),
};

export const TextStyle: Story = {
  render: () => (
    <ToggleGroup aria-label="Text style" selection="multiple" variant="ghost" defaultValue={["bold"]}>
      <ToggleGroupItem value="bold" aria-label="Bold">
        <b>B</b>
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <i>I</i>
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">
        <u>U</u>
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const VerticalAndDisabled: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
      <ToggleGroup aria-label="Vertical" orientation="vertical" defaultValue={["day"]}>
        {periods}
      </ToggleGroup>
      <ToggleGroup
        aria-label="Vertical segmented"
        orientation="vertical"
        variant="segmented"
        defaultValue={["day"]}
      >
        {periods}
      </ToggleGroup>
      <ToggleGroup aria-label="Disabled" disabled defaultValue={["day"]}>
        {periods}
      </ToggleGroup>
    </div>
  ),
};

export const FullWidth: Story = {
  args: { fullWidth: true, variant: "segmented" },
  render: (args) => (
    <div style={{ width: "min(400px, 80vw)" }}>
      <ToggleGroup {...args} />
    </div>
  ),
};

export const OnItsOwn: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8 }}>
      <Toggle>Mute</Toggle>
      <Toggle variant="outline" color="primary" defaultPressed>
        Follow
      </Toggle>
      <Toggle disabled>Disabled</Toggle>
    </div>
  ),
};
