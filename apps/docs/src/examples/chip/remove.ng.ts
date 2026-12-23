import { Component, signal } from "@angular/core";
import { NEXA_CHIP } from "@nexa-ui/angular";

@Component({
  selector: "demo-chip-remove",
  imports: [NEXA_CHIP],
  template: `
    <nexa-chip-group aria-label="Tags" shape="rounded" color="info">
      @for (tag of tags(); track tag) {
        <nexa-chip removable (removed)="remove(tag)">{{ tag }}</nexa-chip>
      }
    </nexa-chip-group>
  `,
})
export default class Remove {
  readonly tags = signal(["design", "docs", "react", "angular"]);
  remove(tag: string) {
    this.tags.update((all) => all.filter((one) => one !== tag));
  }
}
