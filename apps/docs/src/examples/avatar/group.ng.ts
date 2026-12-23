import { Component } from "@angular/core";
import { NexaAvatar, NexaAvatarGroup } from "@nexa-ui/angular";

@Component({
  selector: "demo-avatar-group",
  imports: [NexaAvatar, NexaAvatarGroup],
  template: `
    <nexa-avatar-group [max]="4" aria-label="Project members">
      @for (name of names; track name) {
        <nexa-avatar [name]="name" />
      }
    </nexa-avatar-group>
  `,
})
export default class Group {
  readonly names = [
    "Ada Lovelace",
    "Alan Turing",
    "Grace Hopper",
    "Linus Torvalds",
    "Margaret Hamilton",
    "Tim Berners-Lee",
  ];
}
