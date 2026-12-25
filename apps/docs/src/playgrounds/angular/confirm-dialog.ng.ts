import { Component } from "@angular/core";
import { NEXA_CONFIRM_DIALOG, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-confirm-dialog",
  imports: [...NEXA_CONFIRM_DIALOG, NexaButton],
  template: `
    <button nexaButton color="danger" [nexaConfirmDialogTrigger]="dialog">Delete</button>
    <nexa-confirm-dialog
      #dialog
      [labels]="{ confirm: 'Delete' }"
      [confirmTitle]="args().title"
      [description]="args().description"
      [phrase]="args().phrase"
      [color]="args().color"
      [ignoreCase]="args().ignoreCase"
    />
  `,
})
export default class PlayConfirmDialog extends Play {}
