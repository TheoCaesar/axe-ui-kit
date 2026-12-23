import { Component } from "@angular/core";
import { NEXA_EMPTY_STATE, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-empty-state-error",
  imports: [NEXA_EMPTY_STATE, NexaButton],
  template: `
    <nexa-empty-state kind="error" variant="dashed" emptyTitle="The invoices didn't load">
      The server didn't answer. Your invoices are safe.
      <button nexaButton nexaEmptyStateAction size="sm">Try again</button>
      <button nexaButton nexaEmptyStateAction size="sm" variant="ghost">Get help</button>
    </nexa-empty-state>
  `,
})
export default class Error {}
