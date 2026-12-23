import { Component } from "@angular/core";
import { NexaAvatar, NexaOption, NexaSelect, NexaSelectValue } from "@nexa-ui/angular";

@Component({
  selector: "demo-select-people",
  imports: [NexaAvatar, NexaOption, NexaSelect, NexaSelectValue],
  template: `
    <div class="demo-field">
      <nexa-select label="Assignee" fullWidth [options]="people" value="Ada Lovelace">
        <ng-template nexaOption let-person>
          <span class="demo-row"><nexa-avatar [name]="person.label" size="xs" /> {{ person.label }}</span>
        </ng-template>
        <ng-template nexaSelectValue let-chosen>
          <span class="demo-row"
            ><nexa-avatar [name]="chosen[0].label" size="xs" /> {{ chosen[0].label }}</span
          >
        </ng-template>
      </nexa-select>
    </div>
  `,
})
export default class People {
  readonly people = ["Ada Lovelace", "Grace Hopper", "Alan Turing"].map((name) => ({
    value: name,
    label: name,
  }));
}
