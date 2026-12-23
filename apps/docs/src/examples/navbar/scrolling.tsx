import { Navbar, NavbarBrand, NavbarLink, NavbarNav } from "@nexa-ui/react";

export default function Scrolling() {
  return (
    <div style={{ height: 240, overflowY: "auto" }} tabIndex={0} role="region" aria-label="A small page">
      <Navbar position="sticky" variant="blurred" hideOnScroll elevateOnScroll collapseBelow="never">
        <NavbarBrand>Acme</NavbarBrand>
        <NavbarNav aria-label="Main">
          <NavbarLink href="#home" active>
            Home
          </NavbarLink>
        </NavbarNav>
      </Navbar>
      {Array.from({ length: 15 }, (_, i) => (
        <p key={i} style={{ paddingInline: 16 }}>
          Scroll down, and up again.
        </p>
      ))}
    </div>
  );
}
