import { Component, signal } from "@angular/core";
import { NEXA_TABS } from "@nexa-ui/angular";

@Component({
  selector: "demo-tabs-icons",
  imports: [NEXA_TABS],
  template: `
    <nexa-tabs [(value)]="folder" variant="pills">
      <div nexaTabList aria-label="Mail">
        <button nexaTab value="inbox">
          <svg nexaTabIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v7H2v-7z" />
          </svg>
          Inbox <span nexaTabBadge [count]="12"></span>
        </button>
        <button nexaTab value="sent">
          <svg nexaTabIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
          </svg>
          Sent
        </button>
      </div>
      <div nexaTabPanel value="inbox">Twelve new messages.</div>
      <div nexaTabPanel value="sent">Nothing sent today.</div>
    </nexa-tabs>
  `,
})
export default class Icons {
  readonly folder = signal<string | undefined>("inbox");
}
