import { NOTIFICATIONS_GROUPS, NOTIFICATIONS_SIZES, SURFACE_VARIANTS } from "@nexa-ui/core";
import { NotificationsPanel } from "@nexa-ui/react";
import { NOTIFICATIONS } from "../../examples/app-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    size: oneOf(NOTIFICATIONS_SIZES, "md"),
    variant: oneOf(SURFACE_VARIANTS, "filled"),
    groupBy: oneOf(NOTIFICATIONS_GROUPS, "day"),
    bordered: bool(),
    removable: bool(true),
  },
  render: (props) => (
    <NotificationsPanel defaultItems={NOTIFICATIONS} today="2026-12-24" locale="en" {...props} />
  ),
  react: (a) => `<NotificationsPanel items={items} onItemsChange={setItems} onOpen={open}${a} />`,
  angular: (a) => `<nexa-notifications-panel [(items)]="items" pressable (opened)="open($event)"${a} />`,
} satisfies PlaygroundSpec;
