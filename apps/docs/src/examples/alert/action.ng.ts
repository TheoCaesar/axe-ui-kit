import { Component } from "@angular/core";
import { NexaAlert, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-alert-action",
  imports: [NexaAlert, NexaButton],
  template: `
    <nexa-alert status="danger" alertTitle="Upload failed" closable>
      The server didn't respond.
      <button nexaButton nexaAlertAction size="sm" variant="danger">Retry</button>
    </nexa-alert>
  `,
})
export default class Action {}
