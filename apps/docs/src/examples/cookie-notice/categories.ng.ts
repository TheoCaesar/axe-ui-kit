import { Component, signal } from "@angular/core";
import { NexaButton, NexaCookieNotice } from "@nexa-ui/angular";

@Component({
  selector: "demo-cookie-notice-categories",
  imports: [NexaButton, NexaCookieNotice],
  template: `
    <div class="demo-stack">
      <nexa-cookie-notice
        placement="static"
        [storageKey]="null"
        [categories]="categories"
        [open]="!accepted()"
        (decide)="accepted.set($event.accepted)"
      />
      @if (accepted(); as list) {
        <div class="demo-row">
          You allowed: {{ list.join(", ") }}
          <button nexaButton size="sm" variant="secondary" (click)="accepted.set(null)">
            Cookie settings
          </button>
        </div>
      }
    </div>
  `,
})
export default class Categories {
  readonly accepted = signal<string[] | null>(null);
  readonly categories = [
    { value: "necessary", label: "Necessary", description: "Keeps you signed in.", required: true },
    { value: "video", label: "Videos", description: "Lets us show videos of other sites." },
  ];
}
