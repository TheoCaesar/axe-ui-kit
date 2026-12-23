import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { PaginationAlign } from "@nexa-ui/core";
import { NexaPagination } from "./pagination";

@Component({
  imports: [NexaPagination],
  template: `
    <nexa-pagination
      [total]="97"
      [(page)]="page"
      [(pageSize)]="pageSize"
      [pageSizeOptions]="[10, 25]"
      [getHref]="href()"
      [align]="align()"
      showRange
      showJump
      showFirstLast
    />
  `,
})
class Host {
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly align = signal<PaginationAlign>("start");
  readonly href = signal<((page: number) => string) | undefined>(undefined);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const item = (label: string) => root.querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
  const click = async (label: string) => {
    item(label).click();
    await fixture.whenStable();
  };
  const range = () => root.querySelector(".nexa-pagination__range")!.textContent;
  return { fixture, host: fixture.componentInstance, root, item, click, range };
}

describe("NexaPagination", () => {
  it("changes page and marks the current one", async () => {
    const { host, root, item, click, range } = await setup();
    expect(root.querySelector("[role=navigation]")!.getAttribute("aria-label")).toBe("Pagination");
    expect(item("Previous page").getAttribute("aria-disabled")).toBe("true");
    await click("Previous page");
    expect(host.page()).toBe(1);
    await click("Next page");
    expect(host.page()).toBe(2);
    expect(item("Page 2").getAttribute("aria-current")).toBe("page");
    expect(range()).toBe("11–20 of 97");
    await click("Last page");
    expect(host.page()).toBe(10);
  });

  it("has the rows per page before the buttons when split", async () => {
    const { fixture, host, root } = await setup();
    const nav = root.querySelector("nexa-pagination")!;
    const parts = () => [...nav.children].map((child) => child.className.replace("nexa-pagination__", ""));
    expect(parts()).toEqual(["range", "list", "size", "jump"]);
    host.align.set("split");
    await fixture.whenStable();
    expect(parts()).toEqual(["range", "size", "list", "jump"]);
    expect(nav.classList.contains("nexa-pagination--split")).toBe(true);
  });

  it("keeps the first row when the page size changes", async () => {
    const { fixture, host, root } = await setup();
    host.page.set(5);
    await fixture.whenStable();
    const select = root.querySelector("select")!;
    expect(select.value).toBe("10");
    select.value = "25";
    select.dispatchEvent(new Event("change"));
    expect([host.pageSize(), host.page()]).toEqual([25, 2]);
  });

  it("jumps to a typed page", async () => {
    const { fixture, host, root } = await setup();
    const input = root.querySelector("input")!;
    input.value = "7";
    input.dispatchEvent(new Event("input"));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    await fixture.whenStable();
    expect(host.page()).toBe(7);
    expect(input.value).toBe("");
  });

  it("renders links", async () => {
    const { fixture, host, item, click } = await setup();
    host.href.set((page) => `#p${page}`);
    await fixture.whenStable();
    expect(item("Page 3").getAttribute("href")).toBe("#p3");
    await click("Page 3");
    expect(host.page()).toBe(3);
  });
});
