import { SIDEBAR_COLLAPSE_MODES, SIDEBAR_SIDES, SIDEBAR_SIZES, SIDEBAR_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarMain,
  SidebarSubmenu,
  SidebarTrigger,
  type SidebarLayoutProps,
  type SidebarProps,
} from "./sidebar";

const PATHS = {
  home: "M3 11l9-8 9 8M5 9.5V21h14V9.5",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  chart: "M3 3v18h18M8 17v-5M13 17V8M18 17v-8",
  file: "M14 3H6v18h12V7zM14 3v4h4",
  gear: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
};
function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

function App({ layout, ...props }: SidebarProps & { layout?: SidebarLayoutProps }) {
  return (
    <SidebarLayout
      {...layout}
      style={{ height: 480, minHeight: 0, border: "1px solid var(--nexa-color-border)" }}
    >
      <Sidebar {...props}>
        <SidebarHeader>
          <strong className="nexa-sidebar__hide">Acme</strong>
        </SidebarHeader>
        <SidebarContent aria-label="Main">
          <SidebarGroup label="Shop">
            <SidebarItem icon={<Icon name="home" />} href="#home" active>
              Home
            </SidebarItem>
            <SidebarItem icon={<Icon name="users" />} href="#customers" badge={12}>
              Customers
            </SidebarItem>
            <SidebarSubmenu icon={<Icon name="box" />} label="Products" defaultOpen>
              <SidebarItem href="#all">All products</SidebarItem>
              <SidebarItem href="#stock">Stock</SidebarItem>
            </SidebarSubmenu>
          </SidebarGroup>
          <SidebarGroup label="Reports" collapsible>
            <SidebarItem icon={<Icon name="chart" />} href="#sales">
              Sales
            </SidebarItem>
            <SidebarItem icon={<Icon name="file" />} href="#export" disabled>
              Export
            </SidebarItem>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <ul className="nexa-sidebar__list">
            <SidebarItem icon={<Icon name="gear" />}>Settings</SidebarItem>
          </ul>
        </SidebarFooter>
      </Sidebar>
      <SidebarMain style={{ padding: 16 }}>
        <SidebarTrigger />
        <p>The content of the page.</p>
      </SidebarMain>
    </SidebarLayout>
  );
}

const meta = {
  title: "Components/Sidebar",
  parameters: { layout: "padded" },
  component: Sidebar,
  args: { side: "start", variant: "plain", collapsible: "icons", size: "md" },
  argTypes: {
    side: { control: "inline-radio", options: SIDEBAR_SIDES },
    variant: { control: "inline-radio", options: SIDEBAR_VARIANTS },
    collapsible: { control: "inline-radio", options: SIDEBAR_COLLAPSE_MODES },
    size: { control: "inline-radio", options: SIDEBAR_SIZES },
  },
} satisfies Meta<typeof Sidebar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: (args) => <App {...args} /> };

export const Icons: Story = { render: (args) => <App {...args} layout={{ defaultCollapsed: true }} /> };

export const Floating: Story = { args: { variant: "floating" }, render: (args) => <App {...args} /> };

export const Inset: Story = { args: { variant: "inset" }, render: (args) => <App {...args} /> };

export const AtTheEnd: Story = {
  args: { side: "end", variant: "muted", collapsible: "hidden" },
  render: (args) => <App {...args} />,
};

/** On a narrow layout it slides over the content. */
export const Narrow: Story = {
  render: (args) => (
    <div style={{ width: 380, maxWidth: "100%" }}>
      <App {...args} label="Menu" />
    </div>
  ),
};
