import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaCookieNotice } from "./cookie-notice/cookie-notice";
import { NexaFeedbackPrompt } from "./feedback-prompt/feedback-prompt";
import { NEXA_LOADING_OVERLAY } from "./loading-overlay/loading-overlay";
import { NexaOfflineBanner } from "./offline-banner/offline-banner";
import { NEXA_SITE_BANNER } from "./site-banner/site-banner";

afterEach(() => localStorage.clear());

async function render<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const press = async (name: string) => {
    const button = [...root.querySelectorAll("button")].find(
      (element) => (element.getAttribute("aria-label") ?? element.textContent.trim()) === name,
    );
    button!.click();
    await fixture.whenStable();
  };
  return { fixture, host: fixture.componentInstance, root, press };
}

@Component({
  imports: [NEXA_SITE_BANNER],
  template: `<nexa-site-banner closable storageKey="news-1" (closed)="closed = true"
    >Version 2 is out <a nexaSiteBannerAction href="#">Read</a></nexa-site-banner
  >`,
})
class BannerHost {
  closed = false;
}

it("NexaSiteBanner closes, and stays closed", async () => {
  const { fixture, host, root, press } = await render(BannerHost);
  const banner = root.querySelector<HTMLElement>("nexa-site-banner")!;
  expect(banner.getAttribute("aria-label")).toBe("Announcement");
  expect(banner.querySelector(".nexa-site-banner__actions a")).not.toBeNull();
  expect(banner.querySelector(".nexa-site-banner__icon")!.childNodes).toHaveLength(0);
  await press("Close");
  expect(host.closed).toBe(true);
  expect(banner.style.display).toBe("none");
  fixture.destroy();
  const again = await render(BannerHost);
  expect(again.root.querySelector<HTMLElement>("nexa-site-banner")!.style.display).toBe("none");
});

@Component({
  imports: [NexaOfflineBanner],
  template: `<nexa-offline-banner
    [online]="online()"
    showRetry
    restoredTime="20"
    (retry)="retried = true"
  />`,
})
class OfflineHost {
  readonly online = signal<boolean | undefined>(undefined);
  retried = false;
}

it("NexaOfflineBanner tells when the internet is gone, and when it is back", async () => {
  const { fixture, host, root, press } = await render(OfflineHost);
  const status = root.querySelector("[role=status]")!;
  expect(status.textContent.trim()).toBe("");
  dispatchEvent(new Event("offline"));
  await fixture.whenStable();
  expect(status.textContent).toContain("You are offline");
  await press("Try again");
  expect(host.retried).toBe(true);
  host.online.set(true);
  await fixture.whenStable();
  expect(status.textContent.trim()).toBe("You are back online.");
  await vi.waitFor(() => expect(status.textContent.trim()).toBe(""));
  dispatchEvent(new Event("online"));
});

@Component({
  imports: [NexaCookieNotice],
  template: `<nexa-cookie-notice [open]="open()" (decide)="accepted = $event.accepted" />`,
})
class CookieHost {
  readonly open = signal<boolean | undefined>(undefined);
  accepted: readonly string[] = [];
}

it("NexaCookieNotice asks once, and lets people choose", async () => {
  const { fixture, host, root, press } = await render(CookieHost);
  const notice = root.querySelector<HTMLElement>("nexa-cookie-notice")!;
  expect(notice.style.display).toBe("");
  expect(notice.textContent).toContain("Cookies on this site");
  await press("Let me choose");
  const switches = root.querySelectorAll<HTMLInputElement>("input[role=switch]");
  expect(switches[0]!.disabled).toBe(true);
  switches[1]!.click();
  await fixture.whenStable();
  await press("Save my choice");
  expect(host.accepted).toHaveLength(2);
  expect(notice.style.display).toBe("none");
  host.open.set(true);
  await fixture.whenStable();
  await press("Let me choose");
  expect(root.querySelectorAll<HTMLInputElement>("input[role=switch]")[1]!.checked).toBe(true);
  await press("Accept all");
  expect(host.accepted.length).toBeGreaterThan(2);
});

@Component({
  imports: [NEXA_LOADING_OVERLAY],
  template: `<nexa-loading-overlay [loading]="loading()" label="Saving…"
    ><button>Save</button></nexa-loading-overlay
  >`,
})
class OverlayHost {
  readonly loading = signal(false);
}

it("NexaLoadingOverlay blocks what is below, and gives the focus back", async () => {
  const { fixture, host, root } = await render(OverlayHost);
  const button = root.querySelector("button")!;
  const content = root.querySelector(".nexa-loading-overlay__content")!;
  button.focus();
  host.loading.set(true);
  await fixture.whenStable();
  expect(content.hasAttribute("inert")).toBe(true);
  expect(root.querySelector("[role=status]")!.textContent.trim()).toBe("Saving…");
  button.blur();
  host.loading.set(false);
  await fixture.whenStable();
  expect(content.hasAttribute("inert")).toBe(false);
  expect(document.activeElement).toBe(button);
});

@Component({
  imports: [NexaFeedbackPrompt],
  template: `<nexa-feedback-prompt (rated)="rating = $event" (submitted)="answer = $event" />`,
})
class FeedbackHost {
  rating = "";
  answer: unknown = null;
}

it("NexaFeedbackPrompt asks, takes a comment and says thanks", async () => {
  const { fixture, host, root, press } = await render(FeedbackHost);
  await press("No");
  expect(host.rating).toBe("down");
  const field = root.querySelector("textarea")!;
  field.value = " Too short ";
  field.dispatchEvent(new Event("input"));
  await fixture.whenStable();
  await press("Send");
  expect(host.answer).toEqual({ rating: "down", comment: "Too short" });
  expect(document.activeElement?.textContent.trim()).toBe("Thank you for your feedback!");
});
