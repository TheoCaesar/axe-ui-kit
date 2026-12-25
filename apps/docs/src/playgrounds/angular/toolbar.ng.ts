import { Component } from "@angular/core";
import { NEXA_TOGGLE_GROUP, NEXA_TOOLBAR, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-toolbar",
  imports: [...NEXA_TOGGLE_GROUP, ...NEXA_TOOLBAR, NexaButton],
  template: `
    <nexa-toolbar
      aria-label="Text"
      [size]="args().size"
      [variant]="args().variant"
      [buttonVariant]="args().buttonVariant"
      [bordered]="args().bordered"
      [fit]="args().fit"
    >
      <button nexaButton>Undo</button>
      <nexa-toolbar-separator />
      <nexa-toggle-group selection="multiple" aria-label="Style">
        <button nexaToggleItem value="bold">Bold</button>
        <button nexaToggleItem value="italic">Italic</button>
      </nexa-toggle-group>
      <nexa-toolbar-spacer />
      <span nexaToolbarText>Saved</span>
      <button nexaButton variant="primary">Publish</button>
    </nexa-toolbar>
  `,
})
export default class PlayToolbar extends Play {}
