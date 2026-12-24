import { Component } from "@angular/core";
import { NexaCopyButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-copy-button-made-when-pressed",
  imports: [NexaCopyButton],
  template: `<button nexaCopyButton [copyValue]="getLink" [labels]="labels"></button>`,
})
export default class MadeWhenPressed {
  readonly getLink = () => location.href;
  readonly labels = { copy: "Copy link", copied: "Link copied" };
}
