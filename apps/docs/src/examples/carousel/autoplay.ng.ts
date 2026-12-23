import { Component } from "@angular/core";
import { NEXA_CAROUSEL } from "@nexa-ui/angular";

@Component({
  selector: "demo-carousel-autoplay",
  imports: [...NEXA_CAROUSEL],
  template: `
    <section nexaCarousel ariaLabel="Places" effect="fade" autoplay interval="4000" speed="1200" loop>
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
    </section>
  `,
})
export default class CarouselAutoplayDemo {
  readonly places = [
    { name: "Forest", color: "#14532d" },
    { name: "Ocean", color: "#0c4a6e" },
    { name: "Desert", color: "#7c2d12" },
    { name: "Night", color: "#312e81" },
    { name: "Stone", color: "#334155" },
  ];
}
