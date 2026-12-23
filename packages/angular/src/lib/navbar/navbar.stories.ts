import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  NAVBAR_BREAKPOINTS,
  NAVBAR_LINK_STYLES,
  NAVBAR_SIZES,
  NAVBAR_VARIANTS,
  NAVBAR_WIDTHS,
  type NavbarBreakpoint,
  type NavbarLinkStyle,
  type NavbarSize,
  type NavbarVariant,
  type NavbarWidth,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_MENU } from "../menu/menu";
import { NEXA_NAVBAR } from "./navbar";

type Args = {
  variant: NavbarVariant;
  size: NavbarSize;
  linkStyle: NavbarLinkStyle;
  collapseBelow: NavbarBreakpoint;
  maxWidth: NavbarWidth;
  bordered: boolean;
};
const imports = [NEXA_NAVBAR, NEXA_MENU, NexaButton];
const content = `
        <a nexaNavbarBrand href="#home">Acme</a>
        <nav nexaNavbarNav aria-label="Main">
          <li><a nexaNavbarLink href="#home" active>Home</a></li>
          <li><a nexaNavbarLink href="#pricing">Pricing</a></li>
          <li>
            <button nexaNavbarLink type="button" [nexaMenuTrigger]="products">Products ▾</button>
            <nexa-menu #products>
              <a nexaMenuItem href="#kit">UI kit</a>
              <a nexaMenuItem href="#icons">Icons</a>
            </nexa-menu>
          </li>
        </nav>
        <div nexaNavbarActions><button nexaButton size="sm">Sign in</button></div>`;

const meta: Meta<Args> = {
  title: "Components/Navbar",
  parameters: { layout: "padded" },
  args: {
    variant: "solid",
    size: "md",
    linkStyle: "pill",
    collapseBelow: "md",
    maxWidth: "full",
    bordered: true,
  },
  argTypes: {
    variant: { control: "select", options: NAVBAR_VARIANTS },
    size: { control: "inline-radio", options: NAVBAR_SIZES },
    linkStyle: { control: "inline-radio", options: NAVBAR_LINK_STYLES },
    collapseBelow: { control: "select", options: NAVBAR_BREAKPOINTS },
    maxWidth: { control: "select", options: NAVBAR_WIDTHS },
  },
  render: (args) => ({
    props: { ...args },
    moduleMetadata: { imports },
    template: `
      <header nexaNavbar [variant]="variant" [size]="size" [linkStyle]="linkStyle" [collapseBelow]="collapseBelow"
        [maxWidth]="maxWidth" [bordered]="bordered">${content}
      </header>`,
  }),
};
export default meta;
type Story = StoryObj<Args>;

const show = (template: string, props: Record<string, unknown> = {}): Story => ({
  render: () => ({ props, moduleMetadata: { imports }, template }),
});

export const Playground: Story = {};

export const Variants: Story = show(
  `<div style="display: grid; gap: 16px">
    @for (variant of variants; track variant) {
      <header nexaNavbar [variant]="variant">
        <span nexaNavbarBrand>{{ variant }}</span>
        <nav nexaNavbarNav [attr.aria-label]="variant">
          <li><a nexaNavbarLink href="#a" active>Home</a></li>
          <li><a nexaNavbarLink href="#b">Docs</a></li>
        </nav>
      </header>
    }
  </div>`,
  { variants: NAVBAR_VARIANTS },
);

export const LinkStyles: Story = show(
  `<div style="display: grid; gap: 16px">
    @for (style of styles; track style) {
      <header nexaNavbar [linkStyle]="style">
        <span nexaNavbarBrand>{{ style }}</span>
        <nav nexaNavbarNav align="end" [attr.aria-label]="style">
          <li><a nexaNavbarLink href="#a" active>Home</a></li>
          <li><a nexaNavbarLink href="#b">Docs</a></li>
          <li><a nexaNavbarLink href="#c" disabled>Soon</a></li>
        </nav>
      </header>
    }
  </div>`,
  { styles: NAVBAR_LINK_STYLES },
);

/** The width of the bar decides, not that of the screen. */
export const Narrow: Story = show(
  `<div style="width: 340px; max-width: 100%"><header nexaNavbar [open]="true">${content}</header></div>`,
);

export const HidesOnScroll: Story = show(
  `<div style="height: 260px; overflow-y: auto" tabindex="0" role="region" aria-label="Page">
    <header nexaNavbar position="sticky" variant="blurred" hideOnScroll elevateOnScroll>${content}</header>
    @for (i of rows; track i) {
      <p style="padding-inline: 16px">Paragraph {{ i }}. Scroll down and up again.</p>
    }
  </div>`,
  { rows: Array.from({ length: 20 }, (_, i) => i + 1) },
);
