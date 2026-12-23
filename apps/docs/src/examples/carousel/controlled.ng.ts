import { Component, signal } from "@angular/core";
import { NEXA_CAROUSEL, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-carousel-controlled",
  imports: [...NEXA_CAROUSEL, NexaButton],
  template: `
    <div class="demo-stack">
      <section nexaCarousel ariaLabel="Places" [(index)]="index">
        @for (place of places; track place.name) {
          <div nexaCarouselSlide>
            <div
              style="display: grid; place-items: center; min-height: 140px; border-radius: 12px; color: #fff"
              [style.background]="place.color"
            >
              {{ place.name }}
            </div>
          </div>
        }
        <ng-template nexaCarouselDot let-dot>
          <span style="width: 40px; height: 28px" [style.background]="places[dot]?.color"></span>
        </ng-template>
      </section>
      <div class="demo-row">
        <button nexaButton size="sm" variant="secondary" (click)="index.set(0)">To the start</button>
        <span>You see {{ places[index()]?.name }}.</span>
      </div>
    </div>
  `,
})
export default class CarouselControlledDemo {
  readonly index = signal(1);
  readonly places = [
    { name: "Forest", color: "#14532d" },
    { name: "Ocean", color: "#0c4a6e" },
    { name: "Desert", color: "#7c2d12" },
    { name: "Night", color: "#312e81" },
    { name: "Stone", color: "#334155" },
  ];
}
