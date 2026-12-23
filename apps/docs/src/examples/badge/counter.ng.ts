import { Component, signal } from "@angular/core";
import { NexaBadgeAnchor, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-badge-counter",
  imports: [NexaBadgeAnchor, NexaButton],
  template: `
    <div class="demo-row">
      <nexa-badge-anchor [content]="count()" [max]="9" [label]="count() + ' notifications'">
        <button nexaButton iconOnly variant="ghost" aria-label="Notifications">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
        </button>
      </nexa-badge-anchor>
      <button nexaButton size="sm" variant="secondary" (click)="count.set(count() + 1)">Add one</button>
      <button nexaButton size="sm" variant="ghost" (click)="count.set(0)">Clear</button>
    </div>
  `,
})
export default class Counter {
  readonly count = signal(8);
}
