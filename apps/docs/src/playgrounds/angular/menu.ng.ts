import { Component } from "@angular/core";
import { NEXA_MENU, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-menu",
  imports: [NEXA_MENU, NexaButton],
  template: `
    <button nexaButton [nexaMenuTrigger]="menu">Actions</button>
    <nexa-menu
      #menu
      [placement]="args().placement"
      [size]="args().size"
      [loop]="args().loop"
      [matchTriggerWidth]="args().matchTriggerWidth"
    >
      <button nexaMenuItem shortcut="Ctrl+E">Edit</button>
      <button nexaMenuItem shortcut="Ctrl+D">Duplicate</button>
      <button nexaMenuItem disabled>Archive</button>
      <nexa-menu-separator />
      <button nexaMenuItem color="danger">Delete</button>
    </nexa-menu>
  `,
})
export default class PlayMenu extends Play {}
