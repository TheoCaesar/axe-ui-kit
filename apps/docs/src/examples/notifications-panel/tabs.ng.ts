import { Component } from "@angular/core";
import { NEXA_NOTIFICATIONS } from "@nexa-ui/angular";
import { NOTIFICATIONS } from "../app-data";

@Component({
  selector: "demo-notifications-panel-tabs",
  imports: [...NEXA_NOTIFICATIONS],
  template: `
    <nexa-notifications-panel
      [items]="items"
      today="2026-12-24"
      locale="en"
      [tabs]="[{ value: 'mentions', label: 'Mentions' }]"
      pressable
      (opened)="last = 'Opened: ' + $event.title"
      (action)="last = $event.action.label + ': ' + $event.item.title"
    />
    <p role="status">{{ last }}</p>
  `,
})
export default class NotificationsPanelTabsDemo {
  readonly items = NOTIFICATIONS;
  last = "Press one.";
}
