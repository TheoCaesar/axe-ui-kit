import { Component } from "@angular/core";
import { NEXA_SIDEBAR } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-sidebar",
  imports: [NEXA_SIDEBAR],
  template: `
    <nexa-sidebar-layout style="min-height: 0; height: 300px" narrowBelow="480" [shortcut]="null">
      <nexa-sidebar
        [variant]="args().variant"
        [side]="args().side"
        [collapsible]="args().collapsible"
        [size]="args().size"
      >
        <nav nexaSidebarContent aria-label="Main">
          <nexa-sidebar-group label="Shop">
            <li>
              <a nexaSidebarItem href="#home" active>
                <svg nexaSidebarIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path [attr.d]="icons.home" />
                </svg>
                Home
              </a>
            </li>
            <li>
              <a nexaSidebarItem href="#customers" badge="12">
                <svg nexaSidebarIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path [attr.d]="icons.users" />
                </svg>
                Customers
              </a>
            </li>
            <nexa-sidebar-submenu label="Products">
              <svg nexaSidebarIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path [attr.d]="icons.box" />
              </svg>
              <li><a nexaSidebarItem href="#all">All products</a></li>
              <li><a nexaSidebarItem href="#stock">Stock</a></li>
            </nexa-sidebar-submenu>
          </nexa-sidebar-group>
        </nav>
      </nexa-sidebar>
      <main nexaSidebarMain style="padding: 12px">
        <button nexaSidebarTrigger></button>
        <p>The page</p>
      </main>
    </nexa-sidebar-layout>
  `,
})
export default class PlaySidebar extends Play {
  readonly icons = {
    home: "M3 11l9-8 9 8M5 9.5V21h14V9.5",
    users:
      "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
    box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  };
}
