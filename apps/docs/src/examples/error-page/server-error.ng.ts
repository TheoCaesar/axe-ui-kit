import { Component } from "@angular/core";
import { NEXA_ERROR_PAGE, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-error-page-server-error",
  imports: [NEXA_ERROR_PAGE, NexaButton],
  template: `
    <nexa-error-page code="500" [headingLevel]="3" hideCode reference="Error 7f3a-21">
      <button nexaButton>Try again</button>
      <a nexaButton href="#examples" variant="secondary">Go to the home page</a>
    </nexa-error-page>
  `,
})
export default class ServerError {}
