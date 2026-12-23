import { FLOATING_PLACEMENTS, MENU_SIZES } from "@nexa-ui/core";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    placement: oneOf(FLOATING_PLACEMENTS, "bottom-start"),
    size: oneOf(MENU_SIZES, "md"),
    loop: bool(true),
    matchTriggerWidth: bool(),
  },
  render: (props) => (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuContent {...props}>
        <MenuItem shortcut="Ctrl+E">Edit</MenuItem>
        <MenuItem shortcut="Ctrl+D">Duplicate</MenuItem>
        <MenuItem disabled>Archive</MenuItem>
        <MenuSeparator />
        <MenuItem color="danger">Delete</MenuItem>
      </MenuContent>
    </Menu>
  ),
  react: (a) => `<Menu>
  <MenuTrigger>Actions</MenuTrigger>
  <MenuContent${a}>
    <MenuItem shortcut="Ctrl+E">Edit</MenuItem>
    <MenuItem shortcut="Ctrl+D">Duplicate</MenuItem>
    <MenuItem disabled>Archive</MenuItem>
    <MenuSeparator />
    <MenuItem color="danger">Delete</MenuItem>
  </MenuContent>
</Menu>`,
  angular: (a) => `<button nexaButton [nexaMenuTrigger]="menu">Actions</button>

<nexa-menu #menu${a}>
  <button nexaMenuItem shortcut="Ctrl+E">Edit</button>
  <button nexaMenuItem shortcut="Ctrl+D">Duplicate</button>
  <button nexaMenuItem disabled>Archive</button>
  <nexa-menu-separator />
  <button nexaMenuItem color="danger">Delete</button>
</nexa-menu>`,
} satisfies PlaygroundSpec;
