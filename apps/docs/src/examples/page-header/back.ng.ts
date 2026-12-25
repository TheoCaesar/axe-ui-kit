import { Component } from "@angular/core";
import { NEXA_PAGE_HEADER } from "@nexa-ui/angular";

@Component({
  selector: "demo-page-header-back",
  imports: [...NEXA_PAGE_HEADER],
  template: `<nexa-page-header
    headingLevel="3"
    [pageTitle]="title"
    backLabel="All invoices"
    (back)="title = 'All invoices'"
  />`,
})
export default class PageHeaderBackDemo {
  title = "Invoice 1041";
}
