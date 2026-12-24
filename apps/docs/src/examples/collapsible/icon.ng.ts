import { Component, signal } from "@angular/core";
import { NEXA_COLLAPSIBLE } from "@nexa-ui/angular";

@Component({
  selector: "demo-collapsible-icon",
  imports: [NEXA_COLLAPSIBLE],
  template: `
    <nexa-collapsible label="Shipping" description="Two working days" variant="subtle" [(open)]="open">
      <svg
        nexaCollapsibleIcon
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
      >
        <path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8" />
      </svg>
      You get a mail with a link, so you can see where your order is.
    </nexa-collapsible>
  `,
})
export default class Icon {
  readonly open = signal(true);
}
