import { SIDEBAR_COLLAPSE_MODES, SIDEBAR_SIDES, SIDEBAR_SIZES, SIDEBAR_VARIANTS } from "@nexa-ui/core";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarLayout,
  SidebarMain,
  SidebarSubmenu,
  SidebarTrigger,
} from "@nexa-ui/react";
import { oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const icons = {
  home: "M3 11l9-8 9 8M5 9.5V21h14V9.5",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
};

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export default {
  wide: true,
  controls: {
    variant: oneOf(SIDEBAR_VARIANTS, "plain"),
    side: oneOf(SIDEBAR_SIDES, "start"),
    collapsible: oneOf(SIDEBAR_COLLAPSE_MODES, "icons"),
    size: oneOf(SIDEBAR_SIZES, "md"),
  },
  render: (props) => (
    <SidebarLayout style={{ minHeight: 0, height: 300 }} narrowBelow={480} shortcut={null}>
      <Sidebar {...props}>
        <SidebarContent aria-label="Main">
          <SidebarGroup label="Shop">
            <SidebarItem href="#home" icon={<Icon d={icons.home} />} active>
              Home
            </SidebarItem>
            <SidebarItem href="#customers" icon={<Icon d={icons.users} />} badge={12}>
              Customers
            </SidebarItem>
            <SidebarSubmenu label="Products" icon={<Icon d={icons.box} />}>
              <SidebarItem href="#all">All products</SidebarItem>
              <SidebarItem href="#stock">Stock</SidebarItem>
            </SidebarSubmenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarMain style={{ padding: 12 }}>
        <SidebarTrigger />
        <p>The page</p>
      </SidebarMain>
    </SidebarLayout>
  ),
  react: (a) => `<SidebarLayout>
  <Sidebar${a}>
    <SidebarContent aria-label="Main">
      <SidebarGroup label="Shop">
        <SidebarItem href="/" icon={<HomeIcon />} active>Home</SidebarItem>
        <SidebarItem href="/customers" icon={<UsersIcon />} badge={12}>Customers</SidebarItem>
        <SidebarSubmenu label="Products" icon={<BoxIcon />}>
          <SidebarItem href="/products">All products</SidebarItem>
          <SidebarItem href="/stock">Stock</SidebarItem>
        </SidebarSubmenu>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
  <SidebarMain>
    <SidebarTrigger />
    …
  </SidebarMain>
</SidebarLayout>`,
  angular: (a) => `<nexa-sidebar-layout>
  <nexa-sidebar${a}>
    <nav nexaSidebarContent aria-label="Main">
      <nexa-sidebar-group label="Shop">
        <li><a nexaSidebarItem href="/" active><svg nexaSidebarIcon>…</svg>Home</a></li>
        <li><a nexaSidebarItem href="/customers" badge="12"><svg nexaSidebarIcon>…</svg>Customers</a></li>
        <nexa-sidebar-submenu label="Products">
          <svg nexaSidebarIcon>…</svg>
          <li><a nexaSidebarItem href="/products">All products</a></li>
          <li><a nexaSidebarItem href="/stock">Stock</a></li>
        </nexa-sidebar-submenu>
      </nexa-sidebar-group>
    </nav>
  </nexa-sidebar>
  <main nexaSidebarMain>
    <button nexaSidebarTrigger></button>
    …
  </main>
</nexa-sidebar-layout>`,
} satisfies PlaygroundSpec;
