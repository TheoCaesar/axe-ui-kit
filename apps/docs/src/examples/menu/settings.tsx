import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@nexa-ui/react";
import { useState } from "react";

export default function Settings() {
  const [grid, setGrid] = useState(true);
  const [sort, setSort] = useState("name");
  return (
    <div className="demo-row">
      <Menu>
        <MenuTrigger variant="secondary">View</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
            Show grid
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup label="Sort by" value={sort} onValueChange={setSort}>
            <MenuRadioItem value="name">Name</MenuRadioItem>
            <MenuRadioItem value="date">Date</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
      <span>
        Grid {grid ? "on" : "off"}, sorted by {sort}
      </span>
    </div>
  );
}
