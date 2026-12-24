import { Component, DOCUMENT, ElementRef, afterRenderEffect, computed, inject, input } from "@angular/core";
import {
  READING_PROGRESS_LABEL,
  attachReadingProgress,
  createScroller,
  getReadingProgressClassName,
  type ReadingProgressColor,
  type ReadingProgressPosition,
  type ReadingProgressSize,
} from "@nexa-ui/core";

/** A thin line that fills while you read: `<nexa-reading-progress [article]="article" />`. */
@Component({
  selector: "nexa-reading-progress",
  host: {
    role: "progressbar",
    style: "display: block",
    "aria-valuemin": "0",
    "aria-valuemax": "100",
    "[class]": "className()",
    "[attr.aria-label]": "label()",
  },
  template: `<div class="nexa-reading-progress__bar"></div>`,
})
export class NexaReadingProgress {
  readonly color = input<ReadingProgressColor>();
  readonly size = input<ReadingProgressSize>();
  /** The top or bottom of the window, or "static": where you put it, such as under a Navbar. */
  readonly position = input<ReadingProgressPosition>();
  /** The box that scrolls. Default: the page. */
  readonly container = input<HTMLElement | null>();
  /** Only this part of the page counts, for example without the comments below it. */
  readonly article = input<HTMLElement | null>();
  readonly label = input(READING_PROGRESS_LABEL);

  protected readonly className = computed(() =>
    getReadingProgressClassName({ color: this.color(), size: this.size(), position: this.position() }),
  );

  constructor() {
    const bar = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const document = inject(DOCUMENT);
    afterRenderEffect((onCleanup) =>
      onCleanup(attachReadingProgress(bar, createScroller(document, this.container()), this.article())),
    );
  }
}
