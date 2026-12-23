import { Component } from "@angular/core";
import { NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-button-colors",
  imports: [NexaButton],
  template: `
    <div class="demo-row">
      <button nexaButton color="success">Approve</button>
      <button nexaButton color="warning">Pause</button>
      <button nexaButton color="danger">Delete</button>
      <button nexaButton variant="secondary" color="info">Details</button>
      <button nexaButton variant="ghost" color="danger">Remove</button>
    </div>
  `,
})
export default class Colors {}
