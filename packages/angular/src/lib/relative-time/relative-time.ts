import { Component, afterRenderEffect, computed, input, signal } from "@angular/core";
import {
  getExactTime,
  getMachineTime,
  getRelativeTime,
  toTime,
  watchRelativeTime,
  type RelativeTimeStyle,
  type TimeInput,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";

/** "5 minutes ago", which stays right while the page is open: `<time [nexaRelativeTime]="post.date"></time>`. */
@Component({
  selector: "time[nexaRelativeTime]",
  host: {
    class: "nexa-relative-time",
    "[attr.datetime]": "machine()",
    "[attr.title]": "exact()",
  },
  template: "{{ text() }}",
})
export class NexaRelativeTime {
  /** The moment: a Date, a number of ms, or a text such as "2026-08-12T10:00:00Z". */
  readonly value = input.required<TimeInput>({ alias: "nexaRelativeTime" });
  /** Measures from this moment, and then stands still. Default: now. */
  readonly now = input<TimeInput>();
  /** Such as "nl". Default: the language of the browser. */
  readonly locale = input<string>();
  readonly format = input<RelativeTimeStyle>();
  /** Shows the date when it is longer ago (or ahead) than this many ms. */
  readonly absoluteAfter = input(undefined, { transform: optionalNumber });

  private readonly clock = signal(Date.now());
  protected readonly machine = computed(() => getMachineTime(this.value()));
  protected readonly exact = computed(() => getExactTime(this.value(), this.locale()));
  protected readonly text = computed(() =>
    getRelativeTime(this.value(), this.now() ?? this.clock(), {
      locale: this.locale(),
      format: this.format(),
      absoluteAfter: this.absoluteAfter(),
    }),
  );

  constructor() {
    afterRenderEffect((onCleanup) => {
      const time = toTime(this.value());
      if (this.now() === undefined) onCleanup(watchRelativeTime(time, () => this.clock.set(Date.now())));
    });
  }
}
