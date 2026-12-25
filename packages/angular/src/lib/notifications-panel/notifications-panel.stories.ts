import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  NOTIFICATIONS_GROUPS,
  NOTIFICATIONS_SIZES,
  SURFACE_VARIANTS,
  type NotificationItem,
} from "@nexa-ui/core";
import { bind, show } from "../finance/finance-story";
import { NexaLink } from "../link/link";
import { NEXA_NAVBAR } from "../navbar/navbar";
import { NEXA_NOTIFICATIONS } from "./notifications-panel";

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
  { value: "3", title: "Backup finished", date: "2026-12-23T23:00", color: "success", read: true },
  {
    value: "4",
    title: "Your card expires soon",
    description: "Change it before January.",
    date: "2026-12-12T10:00",
    color: "warning",
  },
];
const imports = [NexaLink, ...NEXA_NAVBAR, ...NEXA_NOTIFICATIONS];
const around = "width: 400px; max-width: 100%";
const more = `pressable (opened)="last = 'Opened: ' + $event.title" (action)="last = $event.action.label + ': ' + $event.item.title"`;
const after = '<p role="status">{{ last }}</p>';
const props = () => ({ last: "" });

const meta: Meta = {
  title: "Components/NotificationsPanel",
  args: {
    items: ITEMS,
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
  render: show("nexa-notifications-panel", { imports, around, more, after, props }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const YourOwnTabs: Story = { args: { tabs: [{ value: "mentions", label: "Mentions" }] } };
export const Empty: Story = { args: { items: [] } };
export const Loading: Story = { args: { items: [], loading: true } };
export const WithAFooter: Story = {
  render: show("nexa-notifications-panel", {
    imports,
    around,
    more,
    after,
    props,
    inside: '<a nexaLink nexaNotificationsFooter href="#settings">Settings</a>',
  }),
};
/** The bell for in your navbar. */
export const Bell: Story = {
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<div style="min-height: 480px"><header nexaNavbar bordered><span nexaNavbarBrand>Acme</span>
      <div nexaNavbarActions><nexa-notifications-button ${bind(args, "variant", "bordered")} /></div></header></div>`,
  }),
};
