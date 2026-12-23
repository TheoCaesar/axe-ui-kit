import { Component } from "@angular/core";
import { NEXA_DIALOG, NexaButton, NexaInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-dialog",
  imports: [NEXA_DIALOG, NexaButton, NexaInput],
  template: `
    <button nexaButton [nexaDialogTrigger]="dialog">Edit profile</button>
    <nexa-dialog
      #dialog
      [size]="args().size"
      [placement]="args().placement"
      [modal]="args().modal"
      [closeOnEscape]="args().closeOnEscape"
      [closeOnBackdropClick]="args().closeOnBackdropClick"
      [showCloseButton]="args().showCloseButton"
    >
      <h2 nexaDialogTitle>Edit profile</h2>
      <p nexaDialogDescription>Your team sees this name.</p>
      <div nexaDialogBody><nexa-input label="Name" value="Ada Lovelace" fullWidth /></div>
      <div nexaDialogFooter>
        <button nexaButton variant="secondary" nexaDialogClose>Cancel</button>
        <button nexaButton nexaDialogClose="save">Save</button>
      </div>
    </nexa-dialog>
  `,
})
export default class PlayDialog extends Play {}
