import { Component } from "@angular/core";
import { NEXA_IMAGE } from "@nexa-ui/angular";
import { hills } from "../../examples/image/pictures";
import { Play } from "../play.ng";

@Component({
  selector: "play-image",
  imports: [NEXA_IMAGE],
  template: `<nexa-image
    [src]="hills"
    alt="Hills under the sun"
    style="width: 18rem"
    [ratio]="args().ratio"
    [fit]="args().fit"
    [radius]="args().radius"
    [bordered]="args().bordered"
    [caption]="args().caption"
  />`,
})
export default class PlayImage extends Play {
  readonly hills = hills;
}
