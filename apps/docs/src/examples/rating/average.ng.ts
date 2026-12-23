import { Component } from "@angular/core";
import { NexaRating } from "@nexa-ui/angular";

@Component({
  selector: "demo-rating-average",
  imports: [NexaRating],
  template: ` <nexa-rating ariaLabel="Average of 218 reviews" readOnly [value]="4.3" showLabel /> `,
})
export default class RatingAverageDemo {}
