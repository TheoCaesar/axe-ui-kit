import { NAVBAR_BREAKPOINTS, NAVBAR_LINK_STYLES, NAVBAR_SIZES, NAVBAR_VARIANTS } from "@nexa-ui/core";
import { Button, Navbar, NavbarActions, NavbarBrand, NavbarLink, NavbarNav } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    variant: oneOf(NAVBAR_VARIANTS, "solid"),
    linkStyle: oneOf(NAVBAR_LINK_STYLES, "pill"),
    size: oneOf(NAVBAR_SIZES, "md"),
    collapseBelow: oneOf(NAVBAR_BREAKPOINTS, "md"),
    bordered: bool(true),
  },
  render: (props) => (
    <Navbar {...props}>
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
  ),
  react: (a) => `<Navbar${a}>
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
</Navbar>`,
  angular: (a) => `<header nexaNavbar${a}>
  <a nexaNavbarBrand href="#">Acme</a>
  <nav nexaNavbarNav aria-label="Main">
    <li><a nexaNavbarLink href="#home" active>Home</a></li>
    <li><a nexaNavbarLink href="#docs">Docs</a></li>
    <li><a nexaNavbarLink href="#pricing">Pricing</a></li>
  </nav>
  <div nexaNavbarActions><button nexaButton size="sm">Sign in</button></div>
</header>`,
} satisfies PlaygroundSpec;
