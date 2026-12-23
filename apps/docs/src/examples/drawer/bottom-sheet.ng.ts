import { Component } from "@angular/core";
import { NEXA_DRAWER, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-drawer-bottom-sheet",
  imports: [NEXA_DRAWER, NexaButton],
  template: `
    <button nexaButton variant="secondary" [nexaDrawerTrigger]="sheet">Share</button>
    <nexa-drawer #sheet placement="bottom" size="sm">
      <h2 nexaDrawerTitle>Share this page</h2>
      <div nexaDrawerBody>On a touch screen you can drag it down to close it.</div>
      <div nexaDrawerFooter>
        <button nexaButton nexaDrawerClose>Copy link</button>
      </div>
    </nexa-drawer>
  `,
})
export default class BottomSheet {}
