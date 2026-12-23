import { Component } from "@angular/core";
import { NexaPagination } from "@nexa-ui/angular";

@Component({
  selector: "demo-pagination-split",
  imports: [NexaPagination],
  template: `<nexa-pagination total="243" align="split" showRange [pageSizeOptions]="[10, 25, 50]" />`,
})
export default class Split {}
