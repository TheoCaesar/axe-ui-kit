import { Component } from "@angular/core";
import { NexaRating } from "@nexa-ui/angular";

@Component({
  selector: "demo-rating-names",
  imports: [NexaRating],
  template: `
    <nexa-rating label="How was your stay?" [value]="4" clearable showLabel [getLabel]="getName" />
  `,
})
export default class RatingNamesDemo {
  readonly names = ["Very bad", "Bad", "Fine", "Good", "Very good"];
  readonly getName = (value: number) => this.names[value - 1] ?? "";
}
