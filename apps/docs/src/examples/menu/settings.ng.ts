import { Component, signal } from "@angular/core";
import { NEXA_MENU, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-menu-settings",
  imports: [NEXA_MENU, NexaButton],
  template: `
    <div class="demo-row">
      <button nexaButton variant="secondary" [nexaMenuTrigger]="view">View</button>
      <nexa-menu #view>
        <button nexaMenuCheckboxItem [(checked)]="grid">Show grid</button>
        <nexa-menu-separator />
        <nexa-menu-group label="Sort by" nexaMenuRadioGroup [(value)]="sort">
          <button nexaMenuRadioItem value="name">Name</button>
          <button nexaMenuRadioItem value="date">Date</button>
        </nexa-menu-group>
      </nexa-menu>
      <span>Grid {{ grid() ? "on" : "off" }}, sorted by {{ sort() }}</span>
    </div>
  `,
})
export default class Settings {
  readonly grid = signal(true);
  readonly sort = signal<string | null>("name");
}
