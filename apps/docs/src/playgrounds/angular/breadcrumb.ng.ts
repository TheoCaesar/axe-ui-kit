import { Component } from "@angular/core";
import { NexaBreadcrumb } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-breadcrumb",
  imports: [NexaBreadcrumb],
  template: `
    <nexa-breadcrumb
      [items]="items"
      [separator]="args().separator"
      [maxItems]="args().maxItems"
      [size]="args().size"
      [underline]="args().underline"
      [overflow]="args().overflow"
    />
  `,
})
export default class PlayBreadcrumb extends Play {
  readonly items = [
    { label: "Home", href: "#home" },
    { label: "Shop", href: "#shop" },
    { label: "Clothing", href: "#clothing" },
    { label: "Shoes", href: "#shoes" },
    { label: "Runner 3" },
  ];
}
