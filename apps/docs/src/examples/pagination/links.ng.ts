import { Component } from "@angular/core";
import { NexaPagination } from "@nexa-ui/angular";

@Component({
  selector: "demo-pagination-links",
  imports: [NexaPagination],
  template: `<nexa-pagination [count]="8" [getHref]="getHref" />`,
})
export default class Links {
  readonly getHref = (page: number) => `?page=${page}`;
}
