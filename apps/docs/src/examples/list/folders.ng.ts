import { Component, signal } from "@angular/core";
import { NEXA_LIST, NexaBadge } from "@nexa-ui/angular";

@Component({
  selector: "demo-list-folders",
  imports: [NEXA_LIST, NexaBadge],
  template: `
    <ul nexaList aria-label="Folders" class="demo-field">
      <li nexaListItem clickable [selected]="folder() === 'Inbox'" (itemClick)="folder.set('Inbox')">
        Inbox <span nexaListEnd nexaBadge color="primary">4</span>
      </li>
      <li nexaListItem clickable [selected]="folder() === 'Sent'" (itemClick)="folder.set('Sent')">Sent</li>
      <nexa-list-group label="Projects" collapsible>
        @for (name of projects; track name) {
          <li nexaListItem clickable [selected]="folder() === name" (itemClick)="folder.set(name)">
            {{ name }}
          </li>
        }
      </nexa-list-group>
    </ul>
  `,
})
export default class Folders {
  readonly projects = ["Website", "App"];
  readonly folder = signal("Inbox");
}
