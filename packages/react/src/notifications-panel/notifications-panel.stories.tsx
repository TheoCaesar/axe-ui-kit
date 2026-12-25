import {
  NOTIFICATIONS_GROUPS,
  NOTIFICATIONS_SIZES,
  SURFACE_VARIANTS,
  type NotificationItem,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Link } from "../link/link";
import { Navbar, NavbarActions, NavbarBrand } from "../navbar/navbar";
import { NotificationsButton, NotificationsPanel } from "./notifications-panel";

const ITEMS: NotificationItem[] = [
  {
    value: "1",
    title: "Ann Lee mentioned you",
    description: "Can you look at the new header?",
    date: "2026-12-24T09:30",
    person: "Ann Lee",
    category: "mentions",
  },
  {
    value: "2",
    title: "Bob asks to join your team",
    date: "2026-12-24T08:10",
    person: "Bob Stone",
    actions: [
      { value: "accept", label: "Accept", primary: true },
      { value: "decline", label: "Decline" },
    ],
  },
  {
    value: "3",
    title: "Backup finished",
    date: "2026-12-23T23:00",
    color: "success",
    read: true,
  },
  {
    value: "4",
    title: "Your card expires soon",
    description: "Change it before January.",
    date: "2026-12-12T10:00",
    color: "warning",
  },
];

const meta = {
  title: "Components/NotificationsPanel",
  component: NotificationsPanel,
  args: {
    defaultItems: ITEMS,
    today: "2026-12-24",
    size: "md",
    variant: "filled",
    bordered: false,
    groupBy: "day",
    removable: true,
    loading: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: NOTIFICATIONS_SIZES },
    variant: { control: "select", options: SURFACE_VARIANTS },
    groupBy: { control: "inline-radio", options: NOTIFICATIONS_GROUPS },
  },
  render: function Show(args) {
    const [last, setLast] = useState("");
    return (
      <div style={{ width: 400, maxWidth: "100%" }}>
        <NotificationsPanel
          {...args}
          onOpen={(item) => setLast(`Opened: ${item.title}`)}
          onAction={(action, item) => setLast(`${action.label}: ${item.title}`)}
        />
        <p role="status">{last}</p>
      </div>
    );
  },
} satisfies Meta<typeof NotificationsPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const YourOwnTabs: Story = { args: { tabs: [{ value: "mentions", label: "Mentions" }] } };
export const Empty: Story = { args: { defaultItems: [] } };
export const Loading: Story = { args: { defaultItems: [], loading: true } };
export const WithAFooter: Story = { args: { footer: <Link href="#settings">Settings</Link> } };
/** The bell for in your navbar. */
export const Bell: Story = {
  parameters: { layout: "padded" },
  render: ({ defaultItems, today, size, groupBy, removable, loading }) => (
    <div style={{ minHeight: 480 }}>
      <Navbar bordered>
        <NavbarBrand>Acme</NavbarBrand>
        <NavbarActions>
          <NotificationsButton {...{ defaultItems, today, size, groupBy, removable, loading }} />
        </NavbarActions>
      </Navbar>
    </div>
  ),
};
