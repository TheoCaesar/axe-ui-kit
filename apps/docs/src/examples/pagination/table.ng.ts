import { Component } from "@angular/core";
import { NexaPagination } from "@nexa-ui/angular";

@Component({
  selector: "demo-pagination-table",
  imports: [NexaPagination],
  template: `
    <nexa-pagination
      total="243"
      variant="outline"
      size="sm"
      showRange
      showJump
      showFirstLast
      [pageSizeOptions]="[10, 25, 50]"
    />
  `,
})
export default class Table {}
