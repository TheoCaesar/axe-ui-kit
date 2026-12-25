import { Navbar, NavbarActions, NavbarBrand, NotificationsButton } from "@nexa-ui/react";
import { NOTIFICATIONS } from "../app-data";

export default function NotificationsPanelBellDemo() {
  return (
    <Navbar bordered>
      <NavbarBrand>Acme</NavbarBrand>
      <NavbarActions>
        <NotificationsButton defaultItems={NOTIFICATIONS} today="2026-12-24" locale="en" />
      </NavbarActions>
    </Navbar>
  );
}
