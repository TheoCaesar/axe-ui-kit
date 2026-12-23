import { ContextMenuTrigger, Menu, MenuContent, MenuItem } from "@nexa-ui/react";

export default function Context() {
  return (
    <Menu>
      <ContextMenuTrigger
        tabIndex={0}
        style={{ padding: "3rem", border: "2px dashed var(--nexa-color-border)", borderRadius: 8 }}
      >
        Right-click here, or press long
      </ContextMenuTrigger>
      <MenuContent aria-label="Canvas">
        <MenuItem>Paste</MenuItem>
        <MenuItem>Select all</MenuItem>
      </MenuContent>
    </Menu>
  );
}
