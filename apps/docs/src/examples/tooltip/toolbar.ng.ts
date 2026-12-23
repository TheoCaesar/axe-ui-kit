import { Component } from "@angular/core";
import { NexaButton, NexaTooltip } from "@nexa-ui/angular";

@Component({
  selector: "demo-tooltip-toolbar",
  imports: [NexaButton, NexaTooltip],
  template: `
    <div class="demo-row">
      @for (name of ["Bold", "Italic", "Underline"]; track name) {
        <button nexaButton iconOnly variant="secondary" [nexaTooltip]="name" tooltipRelationship="label">
          {{ name[0] }}
        </button>
      }
    </div>
  `,
})
export default class Toolbar {}
