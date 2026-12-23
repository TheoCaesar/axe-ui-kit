import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@nexa-ui/react";

export default function Submenus() {
  return (
    <Menu>
      <MenuTrigger variant="secondary">File</MenuTrigger>
      <MenuContent>
        <MenuItem>New</MenuItem>
        <MenuSub>
          <MenuSubTrigger>Open recent</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem>report.pdf</MenuItem>
            <MenuItem>budget.xlsx</MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuItem>Print</MenuItem>
      </MenuContent>
    </Menu>
  );
}
