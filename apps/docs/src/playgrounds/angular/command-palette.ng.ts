import { Component } from "@angular/core";
import { NexaButton, NexaCommandPalette } from "@nexa-ui/angular";
import type { CommandItemInput } from "@nexa-ui/core";
import { Play } from "../play.ng";

@Component({
  selector: "play-command-palette",
  imports: [NexaButton, NexaCommandPalette],
  template: `
    <button nexaButton (click)="palette.show()">Search…</button>
    <nexa-command-palette
      #palette
      [items]="items"
      [hotkey]="null"
      [size]="args().size"
      [closeOnSelect]="args().closeOnSelect"
      [loading]="args().loading"
      [loop]="args().loop"
    />
  `,
})
export default class PlayCommandPalette extends Play {
  readonly items: CommandItemInput[] = [
    {
      value: "new",
      label: "New file",
      group: "File",
      icon: "M14 3H6v18h12V7zM14 3v4h4",
      shortcut: "mod+shift+n",
    },
    {
      value: "invite",
      label: "Invite people",
      description: "Send a link by email",
      group: "File",
      icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
    },
    {
      value: "home",
      label: "Go to home",
      group: "Pages",
      icon: "M3 11l9-8 9 8M5 9.5V21h14V9.5",
      href: "#home",
    },
    {
      value: "theme",
      label: "Change theme",
      group: "Settings",
      icon: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M1 12h2M21 12h2",
      placeholder: "Which theme?",
      items: [
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ],
    },
  ];
}
