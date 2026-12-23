import { Component } from "@angular/core";
import { NexaButton, NexaTooltip } from "@nexa-ui/angular";

@Component({
  selector: "demo-button-icons",
  imports: [NexaButton, NexaTooltip],
  template: `
    <div class="demo-row">
      <button nexaButton color="success">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M5 13l4 4L19 7" />
        </svg>
        Approve
      </button>
      <button nexaButton iconOnly variant="secondary" nexaTooltip="Edit" tooltipRelationship="label">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M4 20h4L19 9l-4-4L4 16v4z" />
        </svg>
      </button>
      <button
        nexaButton
        iconOnly
        variant="ghost"
        color="danger"
        nexaTooltip="Delete"
        tooltipRelationship="label"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
        </svg>
      </button>
    </div>
  `,
})
export default class Icons {}
