import { Component } from "@angular/core";
import { NexaScrollspy } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-scrollspy",
  imports: [NexaScrollspy],
  template: `
    <nexa-scrollspy
      [offset]="80"
      [items]="[
        { value: 'examples', label: 'Examples' },
        { value: 'next-to-an-article', label: 'Next to an article', level: 2 },
        { value: 'keyboard', label: 'Keyboard' },
        { value: 'accessibility', label: 'Accessibility' },
      ]"
      [heading]="args().title"
      [variant]="args().variant"
      [size]="args().size"
      [orientation]="args().orientation"
    />
  `,
})
export default class PlayScrollspy extends Play {}
