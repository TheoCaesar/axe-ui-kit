import { Component } from "@angular/core";
import { NEXA_LIST } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-list",
  imports: [NEXA_LIST],
  template: `
    <ul
      nexaList
      [variant]="args().variant"
      [size]="args().size"
      [marker]="args().marker"
      [divided]="args().divided"
    >
      <li nexaListItem description="Mathematician">Ada Lovelace <span nexaListEnd>Online</span></li>
      <li nexaListItem description="Rear admiral">Grace Hopper <span nexaListEnd>Yesterday</span></li>
      <li nexaListItem description="Computer scientist">Alan Turing <span nexaListEnd>Monday</span></li>
    </ul>
  `,
})
export default class PlayList extends Play {}
