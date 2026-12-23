import { Component, signal } from "@angular/core";
import { NexaPagination } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-pagination",
  imports: [NexaPagination],
  template: `
    <nexa-pagination
      [(page)]="page"
      [count]="args().count"
      [siblings]="args().siblings"
      [variant]="args().variant"
      [size]="args().size"
      [shape]="args().shape"
      [align]="args().align"
      [showFirstLast]="args().showFirstLast"
      [showPrevNext]="args().showPrevNext"
      [compact]="args().compact"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayPagination extends Play {
  readonly page = signal(6);
}
