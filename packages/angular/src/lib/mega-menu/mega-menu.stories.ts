import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { MEGA_MENU_ALIGNS, MEGA_MENU_OPEN_ON, MEGA_MENU_WIDTHS } from "@nexa-ui/core";
import { NexaBadge } from "../badge/badge";
import { NexaButton } from "../button/button";
import { show } from "../finance/finance-story";
import { NEXA_NAVBAR } from "../navbar/navbar";
import { NexaPathIcon } from "../utils/icon";
import { NEXA_MEGA_MENU } from "./mega-menu";

const imports = [NexaBadge, NexaButton, NexaPathIcon, ...NEXA_NAVBAR, ...NEXA_MEGA_MENU];
const groups = `<div nexaMegaMenuGroups>
  <nexa-mega-menu-group heading="Build">
    <li><a nexaMegaMenuLink href="#kit" active description="Buttons, forms and tables"><svg nexaMegaMenuIcon nexaPathIcon d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />UI kit</a></li>
    <li><a nexaMegaMenuLink href="#charts" description="Lines, bars and rings"><svg nexaMegaMenuIcon nexaPathIcon d="M4 20V10M10 20V4M16 20v-7M22 20H2" />Charts <span nexaBadge>New</span></a></li>
  </nexa-mega-menu-group>
  <nexa-mega-menu-group heading="Learn">
    <li><a nexaMegaMenuLink href="#guides">Guides</a></li>
    <li><a nexaMegaMenuLink href="#videos">Videos</a></li>
  </nexa-mega-menu-group>
</div>`;
const inNavbar = (inside: string, width = "100%") => {
  const story = show("li nexaMegaMenu", { imports, inside });
  return (args: object) => {
    const { template, ...rest } = story(args);
    return {
      ...rest,
      template: `<div style="min-height: 380px; max-width: 100%; width: ${width}"><header nexaNavbar bordered>
        <a nexaNavbarBrand href="#home">Acme</a>
        <nav nexaNavbarNav aria-label="Main">${template
          .replace(/^<div[^>]*>/, "")
          .replace(/<\/li nexaMegaMenu><\/div>$/, "</li>")}
          <li><a nexaNavbarLink href="#pricing">Pricing</a></li></nav>
        <div nexaNavbarActions><button nexaButton size="sm">Sign in</button></div>
      </header></div>`,
    };
  };
};
const meta: Meta = {
  title: "Components/MegaMenu",
  parameters: { layout: "padded" },
  args: {
    label: "Products",
    columns: 2,
    width: "full",
    align: "start",
    openOn: "click",
    bordered: false,
    open: true,
  },
  argTypes: {
    width: { control: "select", options: MEGA_MENU_WIDTHS },
    align: { control: "inline-radio", options: MEGA_MENU_ALIGNS },
    openOn: { control: "inline-radio", options: MEGA_MENU_OPEN_ON },
  },
  render: inNavbar(groups),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
/** Point at "Products". A click, a finger and the keyboard work too. */
export const OpensWithTheMouse: Story = { args: { openOn: "hover", open: false } };
export const SmallPanel: Story = { args: { width: "auto" } };
export const WithNewsAndAFooter: Story = {
  render:
    inNavbar(`${groups}<div nexaMegaMenuAside><strong>What is new</strong><p>Fifteen building blocks for apps.</p>
    <button nexaButton size="sm" variant="secondary">Read more</button></div>
    <div nexaMegaMenuFooter>Not sure? Talk to us.</div>`),
};
/** In a narrow bar, the panel opens between the links. Open the menu of the bar first. */
export const InANarrowBar: Story = { render: inNavbar(groups, "360px") };
