import { Component } from "@angular/core";
import { NEXA_SITE_BANNER, NexaLink } from "@nexa-ui/angular";

@Component({
  selector: "demo-site-banner-link",
  imports: [NEXA_SITE_BANNER, NexaLink],
  template: `
    <nexa-site-banner color="accent" closable>
      Our new office is open.
      <a nexaLink nexaSiteBannerAction href="#examples" color="inherit">See the photos</a>
    </nexa-site-banner>
  `,
})
export default class WithLink {}
