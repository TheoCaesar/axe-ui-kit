import { Component } from "@angular/core";
import { NexaBadge, NexaButton, NexaThemeSwitch } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-theme-switch",
  imports: [NexaBadge, NexaButton, NexaThemeSwitch],
  template: `
    <div #box class="demo-themed">
      <nexa-theme-switch
        [target]="box"
        [storageKey]="null"
        defaultMode="light"
        [variant]="args().variant"
        [size]="args().size"
        [showLabels]="args().showLabels"
        [includeSystem]="args().includeSystem"
        [bordered]="args().bordered"
      />
      <div class="demo-row"><button nexaButton>Button</button> <span nexaBadge>Badge</span></div>
    </div>
  `,
})
export default class PlayThemeSwitch extends Play {}
