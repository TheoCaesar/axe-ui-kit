import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { AxeSkeleton } from "./skeleton";

@Component({
  imports: [AxeSkeleton],
  template: `
    <axe-skeleton id="text" />
    <axe-skeleton id="circle" variant="circular" width="48" animation="wave" />
    <axe-skeleton id="para" [lines]="3" lastLineWidth="40%" height="2rem" />
    <axe-skeleton id="wrap" variant="rounded" [loading]="loading()"><h2>Ada Lovelace</h2></axe-skeleton>
  `,
})
class Host {
  readonly loading = signal(true);
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const byId = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;
  return { fixture, byId };
}

describe("AxeSkeleton", () => {
  it("is a hidden pulsing text line by default", () => {
    const { byId } = render();
    const el = byId("text");
    expect([...el.classList].sort()).toEqual(["axe-skeleton", "axe-skeleton--pulse", "axe-skeleton--text"]);
    expect(el.getAttribute("aria-hidden")).toBe("true");
  });

  it("keeps a circle round when given one side, reading bare numbers as pixels", () => {
    const { byId } = render();
    const el = byId("circle");
    expect(el.classList.contains("axe-skeleton--wave")).toBe(true);
    expect(el.style.width).toBe("48px");
    expect(el.style.height).toBe("48px");
  });

  it("draws a paragraph with a shorter last line", () => {
    const { byId } = render();
    const el = byId("para");
    expect(el.classList.contains("axe-skeleton-text")).toBe(true);
    expect(el.style.height).toBe("2rem");
    const lines = [...el.querySelectorAll<HTMLElement>(".axe-skeleton--text")];
    expect(lines.map((l) => l.style.width)).toEqual(["100%", "100%", "40%"]);
  });

  it("hides wrapped content while loading and steps aside when loaded", () => {
    const { fixture, byId } = render();
    const el = byId("wrap");
    expect(el.classList.contains("axe-skeleton--rounded")).toBe(true);
    expect(el.querySelector("h2")?.textContent).toBe("Ada Lovelace");

    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();
    expect(el.className).toBe("axe-skeleton-loaded");
    expect(el.getAttribute("aria-hidden")).toBeNull();
    expect(el.querySelector("h2")?.textContent).toBe("Ada Lovelace");
  });
});
