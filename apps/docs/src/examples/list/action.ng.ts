import { Component } from "@angular/core";
import { NEXA_LIST, NexaAvatar, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-list-action",
  imports: [NEXA_LIST, NexaAvatar, NexaButton],
  template: `
    <ul nexaList variant="outline" divided>
      @for (person of people; track person.name) {
        <li nexaListItem href="#person" [description]="person.role">
          <nexa-avatar nexaListStart [name]="person.name" />
          {{ person.name }}
          <button
            nexaButton
            nexaListAction
            size="sm"
            variant="secondary"
            [attr.aria-label]="'Call ' + person.name"
          >
            Call
          </button>
        </li>
      }
    </ul>
  `,
})
export default class Action {
  readonly people = [
    { name: "Ada Lovelace", role: "Mathematician" },
    { name: "Grace Hopper", role: "Rear admiral" },
    { name: "Alan Turing", role: "Computer scientist" },
  ];
}
