import {
  Button,
  MegaMenu,
  MegaMenuAside,
  MegaMenuGroup,
  MegaMenuGroups,
  MegaMenuLink,
  Navbar,
  NavbarBrand,
  NavbarLink,
  NavbarNav,
} from "@nexa-ui/react";

export default function MegaMenuAsideDemo() {
  return (
    <Navbar bordered>
      <NavbarBrand>Acme</NavbarBrand>
      <NavbarNav aria-label="Main">
        <MegaMenu label="Products" columns={2} footer="Not sure? Talk to us.">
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
          <MegaMenuAside>
            <strong>What is new</strong>
            <p>Fifteen building blocks for apps.</p>
            <Button size="sm" variant="secondary">
              Read more
            </Button>
          </MegaMenuAside>
        </MegaMenu>
        <NavbarLink href="#pricing">Pricing</NavbarLink>
      </NavbarNav>
    </Navbar>
  );
}
