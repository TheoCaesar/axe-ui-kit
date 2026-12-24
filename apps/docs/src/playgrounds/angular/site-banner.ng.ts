import { Component } from "@angular/core";
import { NEXA_SITE_BANNER } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-site-banner",
  imports: [NEXA_SITE_BANNER],
  template: `
    @for (closable of [args().closable]; track closable) {
      <nexa-site-banner
        [color]="args().color"
        [variant]="args().variant"
        [align]="args().align"
        [closable]="closable"
        [bordered]="args().bordered"
        >{{ args().message }}</nexa-site-banner
      >
    }
  `,
})
export default class PlaySiteBanner extends Play {}
