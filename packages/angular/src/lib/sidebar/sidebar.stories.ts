import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  SIDEBAR_COLLAPSE_MODES,
  SIDEBAR_SIDES,
  SIDEBAR_SIZES,
  SIDEBAR_VARIANTS,
  type SidebarCollapseMode,
  type SidebarSide,
  type SidebarSize,
  type SidebarVariant,
} from "@nexa-ui/core";
import { NEXA_SIDEBAR } from "./sidebar";

type Args = {
  side: SidebarSide;
  variant: SidebarVariant;
  collapsible: SidebarCollapseMode;
  size: SidebarSize;
  collapsed: boolean;
};
const imports = [NEXA_SIDEBAR];
const PATHS = {
  home: "M3 11l9-8 9 8M5 9.5V21h14V9.5",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  chart: "M3 3v18h18M8 17v-5M13 17V8M18 17v-8",
  file: "M14 3H6v18h12V7zM14 3v4h4",
  gear: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
};
const icon = (name: keyof typeof PATHS) =>
  `<svg nexaSidebarIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name]}" /></svg>`;
const template = `
      <nexa-sidebar-layout [collapsed]="collapsed"
        style="height: 480px; min-height: 0; border: 1px solid var(--nexa-color-border)">
        <nexa-sidebar label="Menu" [side]="side" [variant]="variant" [collapsible]="collapsible" [size]="size">
          <div nexaSidebarHeader><strong class="nexa-sidebar__hide">Acme</strong></div>
          <nav nexaSidebarContent aria-label="Main">
            <nexa-sidebar-group label="Shop">
              <li><a nexaSidebarItem href="#home" active>${icon("home")}Home</a></li>
              <li><a nexaSidebarItem href="#customers" badge="12">${icon("users")}Customers</a></li>
              <nexa-sidebar-submenu label="Products" [open]="true">
                ${icon("box")}
                <li><a nexaSidebarItem href="#all">All products</a></li>
                <li><a nexaSidebarItem href="#stock">Stock</a></li>
              </nexa-sidebar-submenu>
            </nexa-sidebar-group>
            <nexa-sidebar-group label="Reports" collapsible>
              <li><a nexaSidebarItem href="#sales">${icon("chart")}Sales</a></li>
              <li><a nexaSidebarItem disabled>${icon("file")}Export</a></li>
            </nexa-sidebar-group>
          </nav>
          <div nexaSidebarFooter>
            <ul class="nexa-sidebar__list">
              <li><button nexaSidebarItem>${icon("gear")}Settings</button></li>
            </ul>
          </div>
        </nexa-sidebar>
        <main nexaSidebarMain style="padding: 16px">
          <button nexaSidebarTrigger></button>
          <p>The content of the page.</p>
        </main>
      </nexa-sidebar-layout>`;

const meta: Meta<Args> = {
  title: "Components/Sidebar",
  parameters: { layout: "padded" },
  args: { side: "start", variant: "plain", collapsible: "icons", size: "md", collapsed: false },
  argTypes: {
    side: { control: "inline-radio", options: SIDEBAR_SIDES },
    variant: { control: "inline-radio", options: SIDEBAR_VARIANTS },
    collapsible: { control: "inline-radio", options: SIDEBAR_COLLAPSE_MODES },
    size: { control: "inline-radio", options: SIDEBAR_SIZES },
  },
  render: (args) => ({ props: args, moduleMetadata: { imports }, template }),
};
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

export const Icons: Story = { args: { collapsed: true } };

export const Floating: Story = { args: { variant: "floating" } };

export const Inset: Story = { args: { variant: "inset" } };

export const AtTheEnd: Story = { args: { side: "end", variant: "muted", collapsible: "hidden" } };

/** On a narrow layout it slides over the content. */
export const Narrow: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<div style="width: 380px; max-width: 100%">${template}</div>`,
  }),
};
