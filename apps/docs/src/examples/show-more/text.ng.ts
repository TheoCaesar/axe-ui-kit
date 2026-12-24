import { Component } from "@angular/core";
import { NexaTruncatedText } from "@nexa-ui/angular";

@Component({
  selector: "demo-show-more-text",
  imports: [NexaTruncatedText],
  template: `
    <nexa-truncated-text [lines]="2" style="max-width: 24rem">
      We stayed three nights and would come back tomorrow. The room looks out over the garden, breakfast is
      until eleven, and the owner knows every path in the hills. Only the bed is a little soft. Bring shoes
      that can get wet, because the best walk goes through the river.
    </nexa-truncated-text>
  `,
})
export default class Text {}
