import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_ACCORDION } from "./accordion/accordion";
import { NEXA_ALERT } from "./alert/alert";
import { NEXA_AVATAR } from "./avatar/avatar";
import { NexaBadge } from "./badge/badge";
import { NexaCalendar } from "./calendar/calendar";
import { NEXA_CHIP } from "./chip/chip";
import { NexaCollapsible } from "./collapsible/collapsible";
import { NexaCookieNotice } from "./cookie-notice/cookie-notice";
import { NexaCountdown } from "./countdown/countdown";
import { NexaFeedbackPrompt } from "./feedback-prompt/feedback-prompt";
import { NexaImage } from "./image/image";
import { NexaKbd } from "./kbd/kbd";
import { NexaScrollArea } from "./scroll-area/scroll-area";
import { NexaSiteBanner } from "./site-banner/site-banner";
import { NexaStatusIndicator } from "./status-indicator/status-indicator";
import { NexaStickyBar } from "./sticky-bar/sticky-bar";
import { NexaThemeSwitch } from "./theme-switch/theme-switch";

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

@Component({
  imports: [
    NexaCollapsible,
    NexaCookieNotice,
    NexaCountdown,
    NexaFeedbackPrompt,
    NexaImage,
    NexaKbd,
    NexaScrollArea,
    NexaSiteBanner,
    NexaStatusIndicator,
    NexaStickyBar,
    NexaThemeSwitch,
  ],
  template: `
    <nexa-collapsible bordered label="Details" />
    <nexa-cookie-notice bordered [open]="true" />
    <nexa-countdown bordered to="0" />
    <nexa-feedback-prompt bordered />
    <nexa-image bordered src="/a.png" alt="" />
    <nexa-kbd bordered />
    <nexa-scroll-area bordered />
    <nexa-site-banner bordered />
    <nexa-status-indicator bordered />
    <nexa-sticky-bar bordered />
    <nexa-theme-switch bordered />
  `,
})
class UtilitiesHost {}

describe("bordered", () => {
  it("adds a class where it is set, and to everything in a group", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const count = (name: string) => root.querySelectorAll(`.nexa-${name}--bordered`).length;
    expect(["accordion", "alert", "badge", "calendar", "chip"].map(count)).toEqual([1, 1, 1, 1, 2]);
    expect(count("avatar")).toBe(5);
  });

  it("works on the utilities too", () => {
    const fixture = TestBed.createComponent(UtilitiesHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('[class*="--bordered"]')).toHaveLength(11);
  });
});
