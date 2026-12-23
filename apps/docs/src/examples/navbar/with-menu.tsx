import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Navbar,
  NavbarBrand,
  NavbarItem,
  NavbarLink,
  NavbarNav,
} from "@nexa-ui/react";

export default function WithMenu() {
  return (
    <Navbar linkStyle="underline">
      <NavbarBrand>Acme</NavbarBrand>
      <NavbarNav aria-label="Main" align="end">
        <NavbarLink href="#home" active>
          Home
        </NavbarLink>
        <NavbarItem>
          <Menu>
            <MenuTrigger asChild>
              <button type="button" className="nexa-navbar__link">
                Products ▾
              </button>
            </MenuTrigger>
            <MenuContent>
              <MenuItem href="#kit">UI kit</MenuItem>
              <MenuItem href="#icons">Icons</MenuItem>
            </MenuContent>
          </Menu>
        </NavbarItem>
      </NavbarNav>
    </Navbar>
  );
}
