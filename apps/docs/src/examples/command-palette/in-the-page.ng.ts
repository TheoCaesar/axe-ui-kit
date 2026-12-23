import { Component } from "@angular/core";
import type { CommandItemInput } from "@nexa-ui/core";
import { NexaCommandMenu } from "@nexa-ui/angular";

@Component({
  selector: "demo-command-palette-in-the-page",
  imports: [NexaCommandMenu],
  template: `
    <div style="width: 420px; max-width: 100%">
      <nexa-command-menu [items]="items" [labels]="{ placeholder: 'What do you want to do?' }" />
    </div>
  `,
})
export default class CommandPaletteInThePageDemo {
  readonly items: CommandItemInput[] = [
    { value: "copy", label: "Copy link", shortcut: "mod+shift+c", keywords: ["share", "url"] },
    { value: "rename", label: "Rename" },
    { value: "delete", label: "Delete", description: "Moves it to the bin" },
  ];
}
