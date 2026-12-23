import { Component, signal } from "@angular/core";
import { NEXA_SIDEBAR } from "@nexa-ui/angular";

@Component({
  selector: "demo-sidebar-remember",
  imports: [...NEXA_SIDEBAR],
  template: `
    <nexa-sidebar-layout
      style="min-height: 0; height: 200px"
      narrowBelow="0"
      [shortcut]="null"
      [collapsed]="collapsed()"
      (collapsedChange)="save($event)"
    >
      <nexa-sidebar collapsible="hidden" variant="floating">
        <nav nexaSidebarContent aria-label="Main">
          <nexa-sidebar-group>
            <li><a nexaSidebarItem href="#home" active>Home</a></li>
            <li><a nexaSidebarItem href="#about">About</a></li>
          </nexa-sidebar-group>
        </nav>
      </nexa-sidebar>
      <main nexaSidebarMain style="padding: 12px">
        <button nexaSidebarTrigger></button>
        <p>Close it and reload the page.</p>
      </main>
    </nexa-sidebar-layout>
  `,
})
export default class SidebarRememberDemo {
  private readonly key = "my-app-sidebar";
  readonly collapsed = signal(localStorage.getItem(this.key) === "collapsed");

  save(collapsed: boolean) {
    this.collapsed.set(collapsed);
    localStorage.setItem(this.key, collapsed ? "collapsed" : "open");
  }
}
