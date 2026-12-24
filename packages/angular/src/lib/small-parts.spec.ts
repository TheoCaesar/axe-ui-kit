import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaAnimatedNumber } from "./animated-number/animated-number";
import { NEXA_COUNTDOWN } from "./countdown/countdown";
import { NEXA_ERROR_PAGE } from "./error-page/error-page";
import { NEXA_IMAGE } from "./image/image";
import { NexaKbd } from "./kbd/kbd";
import { NexaLoader } from "./loader/loader";
import { NexaRelativeTime } from "./relative-time/relative-time";
import { NexaSkipLink, NexaVisuallyHidden } from "./skip-link/skip-link";
import { NEXA_STATUS_INDICATOR } from "./status-indicator/status-indicator";
import { NexaStoreButton } from "./store-button/store-button";

async function render<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  return { fixture, host: fixture.componentInstance, root: fixture.nativeElement as HTMLElement };
}

@Component({
  imports: [NexaKbd],
  template: `<nexa-kbd>Esc</nexa-kbd><nexa-kbd keys="mod+shift+p" size="lg" variant="flat" />`,
})
class KbdHost {}

it("NexaKbd shows one key, or the keys of a shortcut", async () => {
  const { root } = await render(KbdHost);
  expect([...root.querySelectorAll("kbd")].map((key) => key.textContent)).toEqual([
    "Esc",
    "Ctrl",
    "Shift",
    "P",
  ]);
  expect([...root.lastElementChild!.classList].sort()).toEqual([
    "nexa-kbd",
    "nexa-kbd--flat",
    "nexa-kbd--lg",
  ]);
});

@Component({
  imports: [NexaLoader],
  template: `<nexa-loader label="Sending" showLabel variant="bars" /><nexa-loader
      label=""
      variant="pulse"
    />`,
})
class LoaderHost {}

it("NexaLoader says what is going on, or is only decoration", async () => {
  const { root } = await render(LoaderHost);
  const [first, second] = root.querySelectorAll("nexa-loader");
  expect(first!.getAttribute("role")).toBe("status");
  expect(first!.textContent.trim()).toBe("Sending");
  expect(first!.querySelectorAll(".nexa-loader__shapes > span")).toHaveLength(3);
  expect(second!.hasAttribute("role")).toBe(false);
  expect(second!.getAttribute("aria-hidden")).toBe("true");
});

@Component({
  imports: [NEXA_STATUS_INDICATOR],
  template: `
    <nexa-status-indicator color="success" pulse>Online</nexa-status-indicator>
    <nexa-status-indicator color="danger" showIcon hideLabel>Failed</nexa-status-indicator>
    <nexa-status-indicator><svg nexaStatusIcon id="own"></svg>Own</nexa-status-indicator>
  `,
})
class StatusHost {}

it("NexaStatusIndicator has a dot or an icon, and always a text", async () => {
  const { root } = await render(StatusHost);
  const [dot, icon, own] = root.querySelectorAll("nexa-status-indicator");
  expect(dot!.querySelector(".nexa-status__dot")).not.toBeNull();
  expect(dot!.classList).toContain("nexa-status--pulse");
  expect(icon!.querySelector(".nexa-status__icon path")).not.toBeNull();
  expect(icon!.querySelector(".nexa-visually-hidden")!.textContent).toBe("Failed");
  expect(own!.querySelectorAll("svg")).toHaveLength(1);
});

@Component({
  imports: [NexaSkipLink, NexaStoreButton, NexaVisuallyHidden],
  template: `
    <a nexaSkipLink href="#main"></a>
    <a nexaStoreButton store="app-store" href="#app"></a>
    <span nexaVisuallyHidden focusable>Secret</span>
    <main id="main">Content</main>
  `,
})
class LinksHost {}

it("NexaSkipLink, NexaStoreButton and NexaVisuallyHidden", async () => {
  const { fixture, root } = await render(LinksHost);
  const [skip, store] = root.querySelectorAll("a");
  expect(skip!.textContent.trim()).toBe("Skip to content");
  skip!.click();
  expect(document.activeElement).toBe(root.querySelector("main"));
  expect(store!.querySelector(".nexa-store-button__text")!.textContent).toBe("Download on the App Store");
  expect(store!.rel).toBe("noopener noreferrer");
  expect(root.querySelector("span[nexaVisuallyHidden]")!.className).toBe(
    "nexa-visually-hidden nexa-visually-hidden--focusable",
  );
  fixture.destroy();
});

@Component({
  imports: [NexaRelativeTime],
  template: `<time [nexaRelativeTime]="value" now="2026-08-12T14:00:00Z" locale="en"></time>
    <time [nexaRelativeTime]="now" locale="en" format="narrow"></time>`,
})
class TimeHost {
  readonly value = "2026-08-12T11:00:00Z";
  readonly now = Date.now() - 65_000;
}

it("NexaRelativeTime writes the time in words", async () => {
  const { fixture, root } = await render(TimeHost);
  const [fixed, live] = root.querySelectorAll("time");
  expect(fixed!.textContent).toBe("3 hours ago");
  expect(fixed!.dateTime).toBe("2026-08-12T11:00:00.000Z");
  expect(fixed!.title).toContain("August 12, 2026");
  expect(live!.textContent).toBe("1m ago");
  fixture.destroy();
});

@Component({
  imports: [NEXA_COUNTDOWN],
  template: `<nexa-countdown [to]="to()" [units]="['minute', 'second']" locale="en" (completed)="count()"
    ><b nexaCountdownCompleted>We are live!</b></nexa-countdown
  >`,
})
class CountdownHost {
  readonly to = signal(Date.now() + 120_500);
  readonly count = vi.fn();
}

it("NexaCountdown counts down and tells when it is over", async () => {
  const { fixture, host, root } = await render(CountdownHost);
  const timer = root.querySelector("[role=timer]")!;
  expect(timer.textContent.trim()).toMatch(/^0[12]minutes?\d\dseconds?$/);
  // Long enough for a slow computer: a moment that is already over tells nothing.
  host.to.set(Date.now() + 1500);
  await vi.waitFor(() => expect(timer.textContent.trim()).toBe("We are live!"), 4000);
  expect(host.count).toHaveBeenCalledOnce();
  fixture.destroy();
});

@Component({
  imports: [NexaAnimatedNumber],
  template: `<nexa-animated-number
    [value]="value()"
    locale="en"
    suffix="+"
    duration="30"
    [startWhenVisible]="false"
  />`,
})
class NumberHost {
  readonly value = signal(1500);
}

it("NexaAnimatedNumber counts, and tells screen readers the real number at once", async () => {
  const { fixture, host, root } = await render(NumberHost);
  const moving = root.querySelector("[aria-hidden]")!;
  expect(root.querySelector(".nexa-visually-hidden")!.textContent).toBe("1,500+");
  await vi.waitFor(() => expect(moving.textContent).toBe("1,500+"));
  host.value.set(2000);
  await fixture.whenStable();
  await vi.waitFor(() => expect(moving.textContent).toBe("2,000+"));
  fixture.destroy();
});

@Component({
  imports: [NEXA_ERROR_PAGE],
  template: `
    <nexa-error-page><a href="#">Home</a></nexa-error-page>
    <nexa-error-page code="500" errorTitle="Oops" headingLevel="2" hideMedia hideCode reference="Error 12" />
    <nexa-error-page><img nexaErrorPageMedia alt="" /></nexa-error-page>
  `,
})
class ErrorHost {}

it("NexaErrorPage has a text for every code, and takes your own", async () => {
  const { root } = await render(ErrorHost);
  const [first, second, third] = root.querySelectorAll("nexa-error-page");
  expect(first!.querySelector("h1")!.textContent).toBe("We can't find this page");
  expect(first!.querySelector(".nexa-error-page__code")!.textContent).toBe("404");
  expect(first!.querySelector(".nexa-error-page__actions a")).not.toBeNull();
  expect(second!.querySelector("h2")!.textContent).toBe("Oops");
  expect(second!.querySelector("svg, .nexa-error-page__code")).toBeNull();
  expect(second!.querySelector(".nexa-error-page__actions")!.childNodes).toHaveLength(0);
  expect(second!.textContent).toContain("Error 12");
  expect(third!.querySelector("svg")).toBeNull();
});

@Component({
  imports: [NEXA_IMAGE],
  template: `<nexa-image
    [src]="src()"
    alt="A lake"
    ratio="16:9"
    caption="Lake"
    [darkSrc]="dark()"
    (statusChange)="statuses.push($event)"
  />`,
})
class ImageHost {
  readonly src = signal("/a.jpg");
  readonly dark = signal<string | undefined>(undefined);
  readonly statuses: string[] = [];
}

it("NexaImage keeps its place, and has an answer when it fails", async () => {
  const { fixture, host, root } = await render(ImageHost);
  const element = root.querySelector("nexa-image")!;
  expect(element.getAttribute("data-status")).toBe("loading");
  expect(root.querySelector<HTMLElement>(".nexa-image__frame")!.style.aspectRatio).toBe("16 / 9");
  expect(root.querySelector("img")!.getAttribute("loading")).toBe("lazy");
  root.querySelector("img")!.dispatchEvent(new Event("error"));
  await fixture.whenStable();
  expect(element.textContent).toContain("This picture could not be loaded");
  host.src.set("/b.jpg");
  host.dark.set("/dark.jpg");
  await fixture.whenStable();
  expect(element.getAttribute("data-status")).toBe("loading");
  expect([...root.querySelectorAll("img")].map((image) => image.className)).toEqual([
    "nexa-image__img nexa-image__img--light",
    "nexa-image__img nexa-image__img--dark",
  ]);
  root.querySelector("img")!.dispatchEvent(new Event("load"));
  expect(host.statuses).toEqual(["error", "loaded"]);
});
