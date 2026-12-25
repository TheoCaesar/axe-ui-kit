import { MEGA_MENU_ALIGNS, MEGA_MENU_OPEN_ON, MEGA_MENU_WIDTHS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Navbar, NavbarActions, NavbarBrand, NavbarLink, NavbarNav } from "../navbar/navbar";
import { PathIcon } from "../utils/icon";
import {
  MegaMenu,
  MegaMenuAside,
  MegaMenuGroup,
  MegaMenuGroups,
  MegaMenuLink,
  type MegaMenuProps,
} from "./mega-menu";

const cube = <PathIcon d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />;
const chart = <PathIcon d="M4 20V10M10 20V4M16 20v-7M22 20H2" />;

const groups = (
  <MegaMenuGroups>
    <MegaMenuGroup heading="Build">
      <MegaMenuLink href="#kit" icon={cube} description="Buttons, forms and tables" active>
        UI kit
      </MegaMenuLink>
      <MegaMenuLink
        href="#charts"
        icon={chart}
        description="Lines, bars and rings"
        badge={<Badge>New</Badge>}
      >
        Charts
      </MegaMenuLink>
    </MegaMenuGroup>
    <MegaMenuGroup heading="Learn">
      <MegaMenuLink href="#guides">Guides</MegaMenuLink>
      <MegaMenuLink href="#videos">Videos</MegaMenuLink>
    </MegaMenuGroup>
  </MegaMenuGroups>
);

function InNavbar({ width, ...props }: MegaMenuProps & { barWidth?: number }) {
  const { barWidth, ...rest } = props;
  return (
    <div style={{ minHeight: 380, width: barWidth, maxWidth: "100%" }}>
      <Navbar bordered>
        <NavbarBrand href="#home">Acme</NavbarBrand>
        <NavbarNav aria-label="Main">
          <MegaMenu width={width} {...rest} />
          <NavbarLink href="#pricing">Pricing</NavbarLink>
        </NavbarNav>
        <NavbarActions>
          <Button size="sm">Sign in</Button>
        </NavbarActions>
      </Navbar>
    </div>
  );
}

const meta = {
  title: "Components/MegaMenu",
  parameters: { layout: "padded" },
  component: MegaMenu,
  args: {
    label: "Products",
    columns: 2,
    width: "full",
    align: "start",
    openOn: "click",
    bordered: false,
    defaultOpen: true,
    children: groups,
  },
  argTypes: {
    width: { control: "select", options: MEGA_MENU_WIDTHS },
    align: { control: "inline-radio", options: MEGA_MENU_ALIGNS },
    openOn: { control: "inline-radio", options: MEGA_MENU_OPEN_ON },
    children: { control: false },
  },
  render: (args) => <InNavbar {...args} />,
} satisfies Meta<typeof MegaMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Point at "Products". A click, a finger and the keyboard work too. */
export const OpensWithTheMouse: Story = { args: { openOn: "hover", defaultOpen: false } };
export const SmallPanel: Story = { args: { width: "auto" } };
export const WithNewsAndAFooter: Story = {
  args: {
    children: (
      <>
        {groups}
        <MegaMenuAside>
          <strong>What is new</strong>
          <p>Fifteen building blocks for apps.</p>
          <Button size="sm" variant="secondary">
            Read more
          </Button>
        </MegaMenuAside>
      </>
    ),
    footer: "Not sure? Talk to us.",
  },
};
/** In a narrow bar, the panel opens between the links. Open the menu of the bar first. */
export const InANarrowBar: Story = { render: (args) => <InNavbar {...args} barWidth={360} /> };
