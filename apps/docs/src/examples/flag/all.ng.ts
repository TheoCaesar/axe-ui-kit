import { Component } from "@angular/core";
import { NexaFlag } from "@nexa-ui/angular";
import { FLAG_COUNTRIES, getCountryName } from "@nexa-ui/core";

@Component({
  selector: "demo-flag-all",
  imports: [NexaFlag],
  template: `
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr)); gap: 12px">
      @for (country of countries; track country) {
        <span style="display: flex; align-items: center; gap: 8px">
          <nexa-flag [country]="country" /> {{ getName(country) }}
        </span>
      }
    </div>
  `,
})
export default class All {
  readonly countries = FLAG_COUNTRIES;
  readonly getName = (country: string) => getCountryName(country, "en");
}
