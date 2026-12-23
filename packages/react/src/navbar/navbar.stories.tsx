import {
  NAVBAR_BREAKPOINTS,
  NAVBAR_LINK_STYLES,
  NAVBAR_SIZES,
  NAVBAR_VARIANTS,
  NAVBAR_WIDTHS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import { Navbar, NavbarActions, NavbarBrand, NavbarItem, NavbarLink, NavbarNav } from "./navbar";

const content = (
  <>
    <NavbarBrand href="#home">Acme</NavbarBrand>
    <NavbarNav aria-label="Main">
      <NavbarLink href="#home" active>
        Home
      </NavbarLink>
      <NavbarLink href="#pricing">Pricing</NavbarLink>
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
    <NavbarActions>
      <Button size="sm">Sign in</Button>
    </NavbarActions>
  </>
);

const meta = {
  title: "Components/Navbar",
  parameters: { layout: "padded" },
  component: Navbar,
  args: {
    children: content,
    variant: "solid",
    size: "md",
    linkStyle: "pill",
    collapseBelow: "md",
    bordered: true,
  },
  argTypes: {
    variant: { control: "select", options: NAVBAR_VARIANTS },
    size: { control: "inline-radio", options: NAVBAR_SIZES },
    linkStyle: { control: "inline-radio", options: NAVBAR_LINK_STYLES },
    collapseBelow: { control: "select", options: NAVBAR_BREAKPOINTS },
    maxWidth: { control: "select", options: NAVBAR_WIDTHS },
    children: { control: false },
  },
} satisfies Meta<typeof Navbar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      {NAVBAR_VARIANTS.map((variant) => (
        <Navbar key={variant} variant={variant}>
          <NavbarBrand>{variant}</NavbarBrand>
          <NavbarNav aria-label={variant}>
            <NavbarLink href="#a" active>
              Home
            </NavbarLink>
            <NavbarLink href="#b">Docs</NavbarLink>
          </NavbarNav>
        </Navbar>
      ))}
    </div>
  ),
};

export const LinkStyles: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      {NAVBAR_LINK_STYLES.map((linkStyle) => (
        <Navbar key={linkStyle} linkStyle={linkStyle}>
          <NavbarBrand>{linkStyle}</NavbarBrand>
          <NavbarNav aria-label={linkStyle} align="end">
            <NavbarLink href="#a" active>
              Home
            </NavbarLink>
            <NavbarLink href="#b">Docs</NavbarLink>
            <NavbarLink href="#c" disabled>
              Soon
            </NavbarLink>
          </NavbarNav>
        </Navbar>
      ))}
    </div>
  ),
};

/** The width of the bar decides, not that of the screen. */
export const Narrow: Story = {
  render: () => (
    <div style={{ width: 340, maxWidth: "100%" }}>
      <Navbar defaultOpen>{content}</Navbar>
    </div>
  ),
};

export const HidesOnScroll: Story = {
  render: () => (
    <div style={{ height: 260, overflowY: "auto" }} tabIndex={0} role="region" aria-label="Page">
      <Navbar position="sticky" variant="blurred" hideOnScroll elevateOnScroll>
        {content}
      </Navbar>
      {Array.from({ length: 20 }, (_, i) => (
        <p key={i} style={{ paddingInline: 16 }}>
          Paragraph {i + 1}. Scroll down and up again.
        </p>
      ))}
    </div>
  ),
};
