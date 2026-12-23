import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  TABS_ACTIVATION_MODES,
  TABS_ICON_POSITIONS,
  TABS_ORIENTATIONS,
  TABS_RADII,
  TABS_SIZES,
  TABS_VARIANTS,
} from "@nexa-ui/core";
import { useState } from "react";
import { Tabs, TabsList, TabsPanel, TabsTrigger, type TabsProps } from "./tabs";

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  parameters: { layout: "padded" },
  args: {
    variant: "line",
    size: "md",
    orientation: "horizontal",
    activationMode: "automatic",
    fitted: false,
    loop: true,
  },
  argTypes: {
    variant: { control: "select", options: TABS_VARIANTS },
    size: { control: "select", options: TABS_SIZES },
    radius: { control: "select", options: TABS_RADII },
    orientation: { control: "inline-radio", options: TABS_ORIENTATIONS },
    activationMode: { control: "inline-radio", options: TABS_ACTIVATION_MODES },
    dir: { control: "inline-radio", options: ["ltr", "rtl"] },
    iconPosition: { control: "inline-radio", options: TABS_ICON_POSITIONS },
  },
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="Account settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="billing" disabled>
          Billing
        </TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
      <TabsPanel value="profile">Your name, photo and bio.</TabsPanel>
      <TabsPanel value="password">Change your password here.</TabsPanel>
      <TabsPanel value="billing">Billing is disabled on this plan.</TabsPanel>
      <TabsPanel value="team">Invite people to your team.</TabsPanel>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Line: Story = {};
export const Enclosed: Story = { args: { variant: "enclosed" } };
export const Pills: Story = { args: { variant: "pills" } };
export const Square: Story = { args: { variant: "square" } };
/** `radius` takes a name, a number of px, or a CSS size. */
export const SquareSharp: Story = { args: { variant: "square", radius: "none" } };
export const SquareRounder: Story = { args: { variant: "square", radius: 12 } };
export const Vertical: Story = { args: { orientation: "vertical" } };
export const Fitted: Story = { args: { fitted: true } };
/** Arrow keys only move focus; press Enter or Space to open a tab. */
export const ManualActivation: Story = { args: { activationMode: "manual" } };
export const RightToLeft: Story = { args: { dir: "rtl" } };
export const Small: Story = { args: { size: "sm" } };
export const Large: Story = { args: { size: "lg" } };

function ControlledDemo(args: TabsProps) {
  const [value, setValue] = useState("password");
  return (
    <>
      <p>Selected: {value}</p>
      <Tabs {...args} value={value} onValueChange={setValue}>
        <TabsList aria-label="Controlled tabs">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>
        <TabsPanel value="profile">Profile panel</TabsPanel>
        <TabsPanel value="password">Password panel</TabsPanel>
      </Tabs>
    </>
  );
}

export const Controlled: Story = { render: (args) => <ControlledDemo {...args} /> };

// Small inline icons so the stories need no icon library. Any SVG or icon component works.
const svg = (d: string) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);
const icons = {
  inbox: svg("M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v7H2v-7z"),
  send: svg("M22 2 11 13M22 2l-7 20-4-9-9-4z"),
  star: svg("m12 2 3 7 7 .5-5.5 4.5 2 7.5L12 17l-6.5 4.5 2-7.5L2 9.5 9 9z"),
  trash: svg("M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"),
};

function MailTabs(args: TabsProps & { iconOnly?: boolean }) {
  const { iconOnly, ...tabsArgs } = args;
  const tabs = [
    { value: "inbox", label: "Inbox", icon: icons.inbox, badge: 12 },
    { value: "sent", label: "Sent", icon: icons.send },
    { value: "starred", label: "Starred", icon: icons.star, badge: 128 },
    { value: "trash", label: "Trash", icon: icons.trash, badge: "New" },
  ];
  return (
    <Tabs {...tabsArgs}>
      <TabsList aria-label="Mail folders">
        {tabs.map((t) => (
          <TabsTrigger
            key={t.value}
            value={t.value}
            icon={t.icon}
            badge={t.badge}
            aria-label={iconOnly ? t.label : undefined}
          >
            {iconOnly ? null : t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((t) => (
        <TabsPanel key={t.value} value={t.value}>
          {t.label} folder
        </TabsPanel>
      ))}
    </Tabs>
  );
}

/** Icons before the labels, with badges. 128 shows as "99+". */
export const WithIconsAndBadges: Story = { render: (args) => <MailTabs {...args} /> };
/** iconPosition="top": the MUI / Material "stacked" look. Badges move to the corner. */
export const IconsOnTop: Story = {
  args: { iconPosition: "top", fitted: true },
  render: (args) => <MailTabs {...args} />,
};
export const IconsWithPills: Story = { args: { variant: "pills" }, render: (args) => <MailTabs {...args} /> };
/** Icon-only tabs need an aria-label each; the icon itself is hidden from screen readers. */
export const IconOnly: Story = { render: (args) => <MailTabs {...args} iconOnly /> };
