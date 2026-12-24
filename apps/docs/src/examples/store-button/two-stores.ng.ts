import { Component } from "@angular/core";
import { NexaStoreButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-store-button-two-stores",
  imports: [NexaStoreButton],
  template: `
    <div class="demo-row">
      <a nexaStoreButton store="app-store" href="https://example.com/ios"></a>
      <a nexaStoreButton store="google-play" href="https://example.com/android"></a>
    </div>
  `,
})
export default class TwoStores {}
