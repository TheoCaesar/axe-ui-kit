import { Component } from "@angular/core";
import { NexaCodeInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-code-input-kinds",
  imports: [NexaCodeInput],
  template: `
    <div class="demo-stack">
      <nexa-code-input label="In groups" groupSize="3" value="1234" />
      <nexa-code-input label="Voucher" type="alphanumeric" uppercase length="5" attached value="ab1" />
      <nexa-code-input label="PIN" length="4" mask autocomplete="off" variant="filled" value="12" />
    </div>
  `,
})
export default class CodeInputKindsDemo {}
