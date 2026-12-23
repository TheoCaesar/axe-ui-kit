import { Component } from "@angular/core";
import { NEXA_CAROUSEL } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-carousel",
  imports: [NEXA_CAROUSEL],
  template: `
    <section
      nexaCarousel
      ariaLabel="Places"
      [effect]="args().effect"
      [arrows]="args().arrows"
      [indicators]="args().indicators"
      [slidesPerView]="args().slidesPerView"
      [gap]="args().gap"
      [align]="args().align"
      [loop]="args().loop"
      [autoplay]="args().autoplay"
      [interval]="args().interval"
      [speed]="args().speed"
      [mouseDrag]="args().mouseDrag"
      [stepBy]="args().step"
    >
      @for (place of places; track place.name) {
        <div nexaCarouselSlide>
          <div
            style="display: grid; place-items: center; min-height: 180px; border-radius: 12px; color: #fff"
            [style.background]="place.color"
          >
            {{ place.name }}
          </div>
        </div>
      }
    </section>
  `,
})
export default class PlayCarousel extends Play {
  readonly places = [
    { name: "Forest", color: "#14532d" },
    { name: "Ocean", color: "#0c4a6e" },
    { name: "Desert", color: "#7c2d12" },
    { name: "Night", color: "#312e81" },
    { name: "Stone", color: "#334155" },
  ];
}
