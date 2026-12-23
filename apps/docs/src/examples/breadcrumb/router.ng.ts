import { Component, signal } from "@angular/core";
import { NexaBreadcrumb, type BreadcrumbItemClick } from "@nexa-ui/angular";

@Component({
  selector: "demo-breadcrumb-router",
  imports: [NexaBreadcrumb],
  template: `
    <div class="demo-stack">
      <nexa-breadcrumb [items]="items" (itemClick)="go($event)" />
      <span>{{ last() ? "Go to " + last() : "Press an item" }}</span>
    </div>
  `,
})
export default class BreadcrumbRouterDemo {
  readonly last = signal("");
  readonly items = [
    { label: "Home", href: "/", iconOnly: true, icon: "M3 11l9-8 9 8M5 9.5V21h14V9.5" },
    { label: "Documents", href: "/documents", icon: "M14 3H6v18h12V7zM14 3v4h4" },
    { label: "Report" },
  ];

  go({ item, event }: BreadcrumbItemClick) {
    event.preventDefault();
    // With a router: this.router.navigateByUrl(item.href)
    this.last.set(item.label);
  }
}
