import { Component } from "@angular/core";
import { NEXA_RATING } from "@nexa-ui/angular";

@Component({
  selector: "demo-rating-icons",
  imports: [...NEXA_RATING],
  template: `
    <nexa-rating label="How much do you like it?" color="danger" allowHalf [value]="3.5">
      <ng-template nexaRatingIcon let-filled="filled">{{ filled ? "♥" : "♡" }}</ng-template>
    </nexa-rating>
  `,
})
export default class RatingIconsDemo {}
