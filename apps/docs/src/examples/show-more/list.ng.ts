import { Component } from "@angular/core";
import { NEXA_LIST, NexaShowMore } from "@nexa-ui/angular";

@Component({
  selector: "demo-show-more-list",
  imports: [NEXA_LIST, NexaShowMore],
  template: `
    <nexa-show-more [initial]="3" style="width: 18rem">
      <ul nexaList>
        @for (name of people; track name) {
          <li nexaListItem>{{ name }}</li>
        }
      </ul>
    </nexa-show-more>
  `,
})
export default class PeopleList {
  readonly people = ["Ada", "Alan", "Grace", "Katherine", "Linus", "Margaret", "Radia", "Tim"];
}
