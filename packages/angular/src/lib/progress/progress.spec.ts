import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { AxeSpinner } from "../spinner/spinner";
import { AxeCircularProgress, AxeProgress } from "./progress";

@Component({
  imports: [AxeSpinner, AxeProgress, AxeCircularProgress],
  template: `
    <axe-spinner id="s1" size="lg" />
    <axe-spinner id="s2" [label]="null" />
    <axe-progress id="p1" label="Uploading" [value]="value()" [max]="12" showValue [buffer]="buffer()" />
    <axe-progress id="p2" ariaLabel="Files" [value]="2" [max]="5" [formatValue]="files" showValue />
    <axe-circular-progress id="c1" aria-label="Storage" [value]="value()" showValue />
  `,
})
class Host {
  readonly value = signal<number | null>(3);
  readonly buffer = signal<number | null>(null);
  readonly files = (_: number, v: number) => `${v} of 5 files`;
}

const byId = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`#${id}`);

describe("AxeSpinner", () => {
  it("is a labelled status by default and decorative with [label]=null", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(byId(root, "s1")?.getAttribute("role")).toBe("status");
    expect(byId(root, "s1")?.textContent?.trim()).toBe("Loading");
    expect(byId(root, "s1")?.classList.contains("axe-spinner--lg")).toBe(true);
    expect(byId(root, "s2")?.getAttribute("role")).toBeNull();
    expect(byId(root, "s2")?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("AxeProgress", () => {
  it("is a labelled progressbar with its value, bar and buffer", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.buffer.set(6);
    fixture.detectChanges();
    const root = byId(fixture.nativeElement, "p1");
    const track = root?.querySelector<HTMLElement>('[role="progressbar"]');
    expect(track?.getAttribute("aria-labelledby")).toBe(root?.querySelector(".axe-progress__label")?.id);
    expect(track?.getAttribute("aria-valuenow")).toBe("3");
    expect(track?.getAttribute("aria-valuetext")).toBe("25%");
    expect(root?.querySelector(".axe-progress__value")?.textContent).toBe("25%");
    expect(root?.querySelector<HTMLElement>(".axe-progress__bar")?.style.transform).toBe("translateX(-75%)");
    expect(root?.querySelector<HTMLElement>(".axe-progress__buffer")?.style.transform).toBe(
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

  it("is indeterminate without a value", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.value.set(null);
    fixture.detectChanges();
    const root = byId(fixture.nativeElement, "p1");
    const track = root?.querySelector('[role="progressbar"]');
    expect(track?.hasAttribute("aria-valuenow")).toBe(false);
    expect(track?.getAttribute("aria-busy")).toBe("true");
    expect(root?.classList.contains("axe-progress--indeterminate")).toBe(true);
  });
});

describe("AxeCircularProgress", () => {
  it("draws the arc with the value inside, and spins when indeterminate", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.value.set(12);
    fixture.detectChanges();
    const root = byId(fixture.nativeElement, "c1");
    expect(root?.getAttribute("role")).toBe("progressbar");
    expect(root?.getAttribute("aria-valuenow")).toBe("12");
    expect(root?.querySelector(".axe-progress-circle__value")?.textContent).toBe("12%");
    expect(
      root?.querySelector(".axe-progress-circle__bar")?.getAttribute("stroke-dashoffset"),
    ).not.toBeNull();

    fixture.componentInstance.value.set(null);
    fixture.detectChanges();
    expect(root?.classList.contains("axe-progress-circle--indeterminate")).toBe(true);
    expect(root?.querySelector(".axe-progress-circle__bar")?.hasAttribute("stroke-dasharray")).toBe(false);
  });
});
