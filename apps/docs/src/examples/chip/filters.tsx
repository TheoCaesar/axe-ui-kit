import { Chip, ChipGroup } from "@nexa-ui/react";
import { useState } from "react";

export default function Filters() {
  const [size, setSize] = useState<readonly string[]>(["m"]);
  const [colors, setColors] = useState<readonly string[]>(["blue"]);
  return (
    <div className="demo-stack">
      <ChipGroup aria-label="Size" selection="single" allowEmpty={false} value={size} onValueChange={setSize}>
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
      </ChipGroup>
      <span>
        Size {size}, {colors.join(" or ") || "any colour"}
      </span>
    </div>
  );
}
