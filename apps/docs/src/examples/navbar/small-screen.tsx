import { Button, Navbar, NavbarActions, NavbarBrand, NavbarLink, NavbarNav } from "@nexa-ui/react";

export default function SmallScreen() {
  return (
    <div style={{ maxWidth: 360 }}>
      <Navbar defaultOpen>
        <NavbarBrand href="#">Acme</NavbarBrand>
        <NavbarNav aria-label="Main">
          <NavbarLink href="#home" active>
            Home
          </NavbarLink>
          <NavbarLink href="#docs">Docs</NavbarLink>
          <NavbarLink href="#pricing">Pricing</NavbarLink>
        </NavbarNav>
        <NavbarActions>
          <Button size="sm">Sign in</Button>
        </NavbarActions>
      </Navbar>
    </div>
  );
}
