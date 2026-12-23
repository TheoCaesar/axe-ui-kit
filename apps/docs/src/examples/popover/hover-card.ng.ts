import { Component } from "@angular/core";
import { NEXA_POPOVER, NexaAvatar, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-popover-hover-card",
  imports: [NEXA_POPOVER, NexaAvatar, NexaButton],
  template: `
    <a href="#ada" [nexaPopoverTrigger]="card">&#64;ada</a>
    <nexa-popover #card triggerMode="hover" arrow size="sm">
      <nexa-avatar name="Ada Lovelace" />
      <h2 nexaPopoverTitle>Ada Lovelace</h2>
      <p nexaPopoverDescription>Wrote the first program, in 1843.</p>
      <div nexaPopoverBody><button nexaButton size="sm">Follow</button></div>
    </nexa-popover>
  `,
})
export default class HoverCard {}
