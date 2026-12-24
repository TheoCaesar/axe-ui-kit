import { Component, signal } from "@angular/core";
import { NexaButton, NexaRelativeTime } from "@nexa-ui/angular";

@Component({
  selector: "demo-relative-time-saved",
  imports: [NexaButton, NexaRelativeTime],
  template: `
    <div class="demo-row">
      <button nexaButton (click)="save()">Save</button>
      <span>Saved: <time [nexaRelativeTime]="savedAt()" [absoluteAfter]="30" locale="en"></time></span>
    </div>
  `,
})
export default class Saved {
  readonly savedAt = signal("2026-05-03T09:30:00Z");

  save(): void {
    this.savedAt.set(new Date().toISOString());
  }
}
