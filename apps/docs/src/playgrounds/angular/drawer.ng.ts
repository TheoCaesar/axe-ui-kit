import { Component } from "@angular/core";
import { NEXA_DRAWER, NexaButton, NexaInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-drawer",
  imports: [NEXA_DRAWER, NexaButton, NexaInput],
  template: `
    <button nexaButton [nexaDrawerTrigger]="drawer">Edit profile</button>
    <nexa-drawer
      #drawer
      [placement]="args().placement"
      [size]="args().size"
      [modal]="args().modal"
      [swipeToClose]="args().swipeToClose"
      [closeOnEscape]="args().closeOnEscape"
      [closeOnBackdropClick]="args().closeOnBackdropClick"
      [showCloseButton]="args().showCloseButton"
    >
      <h2 nexaDrawerTitle>Edit profile</h2>
      <p nexaDrawerDescription>Changes are saved when you click Save.</p>
      <div nexaDrawerBody><nexa-input label="Name" value="Ada Lovelace" fullWidth /></div>
      <div nexaDrawerFooter>
        <button nexaButton variant="secondary" nexaDrawerClose>Cancel</button>
        <button nexaButton nexaDrawerClose="save">Save</button>
      </div>
    </nexa-drawer>
  `,
})
export default class PlayDrawer extends Play {}
