import { Component, computed } from "@angular/core";
import { NexaRelativeTime } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-relative-time",
  imports: [NexaRelativeTime],
  template: `<time
    [nexaRelativeTime]="value()"
    [now]="start"
    [format]="args().format"
    [locale]="args().locale"
  ></time>`,
})
export default class PlayRelativeTime extends Play {
  readonly start = Date.now();
  readonly value = computed(() => this.start - Number(this.args()["minutes"]) * 60_000);
}
