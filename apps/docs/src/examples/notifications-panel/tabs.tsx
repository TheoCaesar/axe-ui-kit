import { NotificationsPanel } from "@nexa-ui/react";
import { useState } from "react";
import { NOTIFICATIONS } from "../app-data";

export default function NotificationsPanelTabsDemo() {
  const [last, setLast] = useState("Press one.");
  return (
    <div>
      <NotificationsPanel
        defaultItems={NOTIFICATIONS}
        today="2026-12-24"
        locale="en"
        tabs={[{ value: "mentions", label: "Mentions" }]}
        onOpen={(item) => setLast(`Opened: ${item.title}`)}
        onAction={(action, item) => setLast(`${action.label}: ${item.title}`)}
      />
      <p role="status">{last}</p>
    </div>
  );
}
