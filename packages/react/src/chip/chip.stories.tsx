import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHIP_COLORS, CHIP_SHAPES, CHIP_SIZES, CHIP_VARIANTS } from "@nexa-ui/core";
import { useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Chip, ChipGroup } from "./chip";

const meta = {
  title: "Components/Chip",
  component: Chip,
  args: { children: "Design" },
  argTypes: {
    variant: { control: "select", options: CHIP_VARIANTS },
    color: { control: "select", options: CHIP_COLORS },
    size: { control: "select", options: CHIP_SIZES },
    shape: { control: "select", options: CHIP_SHAPES },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } as const;

export const Default: Story = {};
/** Every colour in every variant: as text, and as a filter that is on. */
export const Matrix: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      {CHIP_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: 8 }}>
          <div style={row}>
            {CHIP_COLORS.map((color) => (
              <Chip key={color} variant={variant} color={color}>
                {color}
              </Chip>
            ))}
          </div>
          <div style={row}>
            {CHIP_COLORS.map((color) => (
              <Chip key={color} variant={variant} color={color} selectable defaultSelected>
                {color}
              </Chip>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};
export const SizesAndShapes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 12 }}>
      {CHIP_SHAPES.map((shape) => (
        <div key={shape} style={row}>
          {CHIP_SIZES.map((size) => (
            <Chip
              key={size}
              size={size}
              shape={shape}
              start={<Avatar name="Ada Lovelace" />}
              onRemove={() => {}}
            >
              Ada Lovelace
            </Chip>
          ))}
        </div>
      ))}
    </div>
  ),
};
export const Actions: Story = {
  render: () => (
    <div style={row}>
      <Chip variant="outline" onClick={() => alert("Added")}>
        Add to calendar
      </Chip>
      <Chip variant="outline" href="#route">
        Show route
      </Chip>
      <Chip variant="outline" onClick={() => {}} disabled>
        Not possible
      </Chip>
    </div>
  ),
};

function FiltersDemo() {
  const [sizes, setSizes] = useState<readonly string[]>(["m"]);
  const [colors, setColors] = useState<readonly string[]>(["red", "blue"]);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <ChipGroup
        aria-label="Size"
        selection="single"
        allowEmpty={false}
        value={sizes}
        onValueChange={setSizes}
      >
        <Chip value="s">Small</Chip>
        <Chip value="m">Medium</Chip>
        <Chip value="l">Large</Chip>
      </ChipGroup>
      <ChipGroup
        aria-label="Colour"
        selection="multiple"
        variant="outline"
        value={colors}
        onValueChange={setColors}
      >
        <Chip value="red">Red</Chip>
        <Chip value="green">Green</Chip>
        <Chip value="blue">Blue</Chip>
        <Chip value="pink" disabled>
          Pink
        </Chip>
      </ChipGroup>
      <output>
        {sizes.join(", ")} · {colors.join(", ") || "any colour"}
      </output>
    </div>
  );
}
/** One choice, and several. */
export const Filters: Story = { render: () => <FiltersDemo /> };

const TAGS = ["design", "docs", "react", "angular", "release"];
function RemovableDemo() {
  const [tags, setTags] = useState(TAGS);
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      <ChipGroup aria-label="Tags" shape="rounded">
        {tags.map((tag) => (
          <Chip key={tag} onRemove={() => setTags((all) => all.filter((one) => one !== tag))}>
            {tag}
          </Chip>
        ))}
      </ChipGroup>
      <Button size="sm" variant="secondary" onClick={() => setTags(TAGS)}>
        Reset
      </Button>
    </div>
  );
}
/** With the keyboard: Tab to a ×, press Enter or Delete, and focus goes to the next tag. */
export const Removable: Story = { render: () => <RemovableDemo /> };

export const Scrolling: Story = {
  render: () => (
    <div style={{ width: 280 }}>
      <ChipGroup aria-label="Topics" selection="single" overflow="scroll">
        {["All", "Music", "Podcasts", "News", "Cooking", "Travel"].map((topic) => (
          <Chip key={topic} value={topic}>
            {topic}
          </Chip>
        ))}
      </ChipGroup>
    </div>
  ),
};
export const LongText: Story = {
  render: () => (
    <div style={{ width: 200 }}>
      <Chip onRemove={() => {}}>A text that is much longer than the room there is</Chip>
    </div>
  ),
};

/** Without and with `bordered`. You rarely need it: the colour is enough on most pages. */
export const Bordered: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      {[false, true].map((bordered) => (
        <Chip key={String(bordered)} bordered={bordered} color="info">
          Design
        </Chip>
      ))}
    </div>
  ),
};
