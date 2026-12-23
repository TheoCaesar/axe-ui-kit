import { Component, signal } from "@angular/core";
import type { CommandItemInput } from "@nexa-ui/core";
import { NEXA_COMMAND_PALETTE } from "@nexa-ui/angular";

@Component({
  selector: "demo-command-palette-hotkey",
  imports: [...NEXA_COMMAND_PALETTE],
  template: `
    <div class="demo-row">
      <span>Press <nexa-shortcut-keys keys="mod+j" /></span>
      @if (last()) {
        <span>You chose “{{ last() }}”.</span>
      }
      <nexa-command-palette [items]="items" hotkey="mod+j" (itemSelect)="last.set($event.item.label)" />
    </div>
  `,
})
export default class CommandPaletteHotkeyDemo {
  readonly last = signal("");
  readonly items: CommandItemInput[] = [
    { value: "copy", label: "Copy link", shortcut: "mod+shift+c", keywords: ["share", "url"] },
    { value: "rename", label: "Rename" },
    { value: "delete", label: "Delete", description: "Moves it to the bin" },
  ];
}
