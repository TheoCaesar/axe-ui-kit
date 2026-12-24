import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaSpinner } from "../spinner/spinner";
import { NexaCircularProgress, NexaProgress } from "./progress";

@Component({
  imports: [NexaSpinner, NexaProgress, NexaCircularProgress],
  template: `
    <nexa-spinner id="s1" size="lg" />
    <nexa-spinner id="s2" [label]="null" />
    <nexa-progress id="p1" label="Uploading" [value]="value()" [max]="12" showValue [buffer]="buffer()" />
    <nexa-progress id="p2" ariaLabel="Files" [value]="2" [max]="5" [formatValue]="files" showValue />
    <nexa-progress id="p3" label="Installing" [value]="40" showValue valuePosition="floating-bottom" />
    <nexa-circular-progress id="c1" aria-label="Storage" [value]="value()" showValue />
    <nexa-circular-progress id="c2" shape="half" aria-label="Storage" [value]="50" />
  `,
})
class Host {
  readonly value = signal<number | null>(3);
  readonly buffer = signal<number | null>(null);
  readonly files = (_: number, v: number) => `${v} of 5 files`;
}

const byId = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`#${id}`);

describe("NexaSpinner", () => {
  it("is a labelled status by default and decorative with [label]=null", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(byId(root, "s1")?.getAttribute("role")).toBe("status");
    expect(byId(root, "s1")?.textContent?.trim()).toBe("Loading");
    expect(byId(root, "s1")?.classList.contains("nexa-spinner--lg")).toBe(true);
    expect(byId(root, "s2")?.getAttribute("role")).toBeNull();
    expect(byId(root, "s2")?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("NexaProgress", () => {
  it("is a labelled progressbar with its value, bar and buffer", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.buffer.set(6);
    fixture.detectChanges();
    const root = byId(fixture.nativeElement, "p1");
    const track = root?.querySelector<HTMLElement>('[role="progressbar"]');
    expect(track?.getAttribute("aria-labelledby")).toBe(root?.querySelector(".nexa-progress__label")?.id);
    expect(track?.getAttribute("aria-valuenow")).toBe("3");
    expect(track?.getAttribute("aria-valuetext")).toBe("25%");
    expect(root?.querySelector(".nexa-progress__value")?.textContent).toBe("25%");
    expect(root?.querySelector<HTMLElement>(".nexa-progress__bar")?.style.transform).toBe("translateX(-75%)");
    expect(root?.querySelector<HTMLElement>(".nexa-progress__buffer")?.style.transform).toBe(
      "translateX(-50%)",
    );
  });

  it("formats the value and names itself with ariaLabel", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const track = byId(fixture.nativeElement, "p2")?.querySelector('[role="progressbar"]');
    expect(track?.getAttribute("aria-label")).toBe("Files");
    expect(track?.getAttribute("aria-valuetext")).toBe("2 of 5 files");
  });

  it("can have the value in a label that moves along", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = byId(fixture.nativeElement, "p3")!;
    expect(root.classList.contains("nexa-progress--value-floating-bottom")).toBe(true);
    expect(root.outerHTML).toContain("--_at: 40%");
    expect(root.querySelectorAll(".nexa-progress__value")).toHaveLength(1);
  });

  it("is indeterminate without a value", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.value.set(null);
    fixture.detectChanges();
    const root = byId(fixture.nativeElement, "p1");
    const track = root?.querySelector('[role="progressbar"]');
    expect(track?.hasAttribute("aria-valuenow")).toBe(false);
    expect(track?.getAttribute("aria-busy")).toBe("true");
    expect(root?.classList.contains("nexa-progress--indeterminate")).toBe(true);
  });
});

describe("NexaCircularProgress", () => {
  it("can be half a circle", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = byId(fixture.nativeElement, "c2")!;
    expect(root.classList.contains("nexa-progress-circle--half")).toBe(true);
    const bar = root.querySelector(".nexa-progress-circle__bar")!;
    const length = Number(bar.getAttribute("stroke-dasharray")!.split(" ")[0]);
    expect(Number(bar.getAttribute("stroke-dashoffset"))).toBeCloseTo(length / 2);
  });

  it("draws the arc with the value inside, and spins when indeterminate", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.value.set(12);
    fixture.detectChanges();
    const root = byId(fixture.nativeElement, "c1");
    expect(root?.getAttribute("role")).toBe("progressbar");
    expect(root?.getAttribute("aria-valuenow")).toBe("12");
    expect(root?.querySelector(".nexa-progress-circle__value")?.textContent).toBe("12%");
    expect(
      root?.querySelector(".nexa-progress-circle__bar")?.getAttribute("stroke-dashoffset"),
    ).not.toBeNull();

    fixture.componentInstance.value.set(null);
    fixture.detectChanges();
    expect(root?.classList.contains("nexa-progress-circle--indeterminate")).toBe(true);
    expect(root?.querySelector(".nexa-progress-circle__bar")?.hasAttribute("stroke-dasharray")).toBe(false);
  });
});
