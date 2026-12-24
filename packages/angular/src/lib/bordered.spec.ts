import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_ACCORDION } from "./accordion/accordion";
import { NEXA_ALERT } from "./alert/alert";
import { NEXA_AVATAR } from "./avatar/avatar";
import { NexaBadge } from "./badge/badge";
import { NexaCalendar } from "./calendar/calendar";
import { NEXA_CHIP } from "./chip/chip";

@Component({
  imports: [NEXA_ACCORDION, NEXA_ALERT, NEXA_AVATAR, NexaBadge, NexaCalendar, NEXA_CHIP],
  template: `
    <nexa-accordion bordered />
    <nexa-alert bordered>Saved</nexa-alert>
    <span nexaBadge bordered>New</span>
    <nexa-calendar bordered />
    <nexa-chip bordered>One</nexa-chip>
    <nexa-chip>Two</nexa-chip>
    <nexa-chip-group bordered aria-label="Tags"><nexa-chip>Three</nexa-chip></nexa-chip-group>
    <nexa-avatar bordered name="Ada Lovelace" />
    <nexa-avatar-group bordered [max]="2">
      <nexa-avatar name="Ada Lovelace" />
      <nexa-avatar name="Alan Turing" />
      <nexa-avatar name="Grace Hopper" />
    </nexa-avatar-group>
  `,
})
class Host {}

describe("bordered", () => {
  it("adds a class where it is set, and to everything in a group", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const count = (name: string) => root.querySelectorAll(`.nexa-${name}--bordered`).length;
    expect(["accordion", "alert", "badge", "calendar", "chip"].map(count)).toEqual([1, 1, 1, 1, 2]);
    expect(count("avatar")).toBe(5);
  });
});
