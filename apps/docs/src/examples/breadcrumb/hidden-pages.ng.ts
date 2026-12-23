import { Component } from "@angular/core";
import { NexaBreadcrumb } from "@nexa-ui/angular";

@Component({
  selector: "demo-breadcrumb-hidden-pages",
  imports: [NexaBreadcrumb],
  template: `
    <div class="demo-stack">
      <nexa-breadcrumb [items]="items" maxItems="3" [labels]="{ nav: 'With a menu' }" />
      <nexa-breadcrumb [items]="items" maxItems="3" collapseMode="expand" [labels]="{ nav: 'In place' }" />
    </div>
  `,
})
export default class BreadcrumbHiddenPagesDemo {
  readonly items = [
    { label: "Home", href: "#home" },
    { label: "Shop", href: "#shop" },
    { label: "Clothing", href: "#clothing" },
    { label: "Shoes", href: "#shoes" },
    { label: "Runner 3" },
  ];
}
