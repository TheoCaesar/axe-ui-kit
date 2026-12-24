import { Component, computed, signal } from "@angular/core";
import { NEXA_INFINITE_SCROLL, NEXA_LIST } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-infinite-scroll",
  imports: [NEXA_INFINITE_SCROLL, NEXA_LIST],
  template: `
    <div tabindex="0" role="region" aria-label="Messages" style="width: 20rem; height: 14rem; overflow: auto">
      <nexa-infinite-scroll
        [mode]="args().mode"
        [hasMore]="count() < 24"
        [loading]="loading()"
        [error]="error()"
        (loadMore)="load()"
      >
        <ul nexaList>
          @for (row of rows(); track row) {
            <li nexaListItem>Message {{ row }}</li>
          }
        </ul>
      </nexa-infinite-scroll>
    </div>
  `,
})
export default class PlayInfiniteScroll extends Play {
  readonly count = signal(6);
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly rows = computed(() => Array.from({ length: this.count() }, (_, i) => i + 1));

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    setTimeout(() => {
      this.loading.set(false);
      if (this.args()["fails"]) this.error.set(true);
      else this.count.update((count) => count + 6);
    }, 900);
  }
}
