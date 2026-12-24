import { Component } from "@angular/core";
import { NexaButton, NexaThemeSwitch } from "@nexa-ui/angular";

@Component({
  selector: "demo-theme-switch-target",
  imports: [NexaButton, NexaThemeSwitch],
  template: `
    <div #box class="demo-themed">
      <nexa-theme-switch [target]="box" [storageKey]="null" defaultMode="dark" showLabels />
      <button nexaButton>Only this box changes</button>
    </div>
  `,
})
export default class Target {}
