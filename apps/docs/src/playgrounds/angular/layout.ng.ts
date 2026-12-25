import { Component } from "@angular/core";
import { NEXA_CARD, NEXA_LAYOUT } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-layout",
  imports: [...NEXA_CARD, ...NEXA_LAYOUT],
  template: `
    <div
      nexaStack
      [direction]="args().direction"
      [gap]="args().gap"
      [alignItems]="args().align"
      [justify]="args().justify"
      [wrapItems]="args().wrap"
      [grow]="args().grow"
      [divided]="args().divided"
    >
      <div nexaCard size="sm"><div nexaCardBody>One</div></div>
      <div nexaCard size="sm"><div nexaCardBody>Two</div></div>
      <div nexaCard size="sm"><div nexaCardBody>Three</div></div>
    </div>
  `,
})
export default class PlayLayout extends Play {}
