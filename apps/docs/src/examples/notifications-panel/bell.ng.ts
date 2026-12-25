import { Component } from "@angular/core";
import { NEXA_NAVBAR, NEXA_NOTIFICATIONS } from "@nexa-ui/angular";
import { NOTIFICATIONS } from "../app-data";

@Component({
  selector: "demo-notifications-panel-bell",
  imports: [...NEXA_NAVBAR, ...NEXA_NOTIFICATIONS],
  template: `
    <header nexaNavbar bordered>
      <span nexaNavbarBrand>Acme</span>
      <div nexaNavbarActions>
        <nexa-notifications-button [items]="items" today="2026-12-24" locale="en" />
      </div>
    </header>
  `,
})
export default class NotificationsPanelBellDemo {
  readonly items = NOTIFICATIONS;
}
