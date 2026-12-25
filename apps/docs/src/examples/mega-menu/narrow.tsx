import {
  MegaMenu,
  MegaMenuGroup,
  MegaMenuGroups,
  MegaMenuLink,
  Navbar,
  NavbarBrand,
  NavbarLink,
  NavbarNav,
} from "@nexa-ui/react";

export default function MegaMenuNarrowDemo() {
  return (
    <Navbar bordered defaultOpen style={{ width: 340, maxWidth: "100%" }}>
      <NavbarBrand>Acme</NavbarBrand>
      <NavbarNav aria-label="Main">
        <MegaMenu label="Products">
          <MegaMenuGroups>
            <MegaMenuGroup heading="Build">
              <MegaMenuLink href="#kit" description="Buttons, forms and tables" active>
                UI kit
              </MegaMenuLink>
            </MegaMenuGroup>
            <MegaMenuGroup heading="Learn">
              <MegaMenuLink href="#guides">Guides</MegaMenuLink>
              <MegaMenuLink href="#videos">Videos</MegaMenuLink>
            </MegaMenuGroup>
          </MegaMenuGroups>
        </MegaMenu>
        <NavbarLink href="#pricing">Pricing</NavbarLink>
      </NavbarNav>
    </Navbar>
  );
}
