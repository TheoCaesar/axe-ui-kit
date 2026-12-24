import { Component, signal } from "@angular/core";
import { NEXA_INFINITE_SCROLL, NEXA_LIST } from "@nexa-ui/angular";

@Component({
  selector: "demo-infinite-scroll-button",
  imports: [NEXA_INFINITE_SCROLL, NEXA_LIST],
  template: `
    <nexa-infinite-scroll
      mode="button"
      [hasMore]="count() < cities.length"
      [loading]="loading()"
      (loadMore)="load()"
      style="width: 18rem"
    >
      <ul nexaList>
        @for (city of cities.slice(0, count()); track city) {
          <li nexaListItem>{{ city }}</li>
        }
      </ul>
    </nexa-infinite-scroll>
  `,
})
export default class Button {
  readonly cities = ["Accra", "Bergen", "Cusco", "Delft", "Essen", "Fukuoka", "Ghent", "Hanoi", "Izmir"];
  readonly count = signal(3);
  readonly loading = signal(false);

  load(): void {
    this.loading.set(true);
    // Your own request comes here.
    setTimeout(() => {
      this.loading.set(false);
      this.count.update((count) => count + 3);
    }, 800);
  }
}
