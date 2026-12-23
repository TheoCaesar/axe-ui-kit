import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { TreeItemInput } from "@nexa-ui/core";
import { NEXA_TREE_VIEW } from "./tree-view";

@Component({
  imports: [NEXA_TREE_VIEW],
  template: `<nexa-tree-view
    ariaLabel="Files"
    [items]="items"
    [checkable]="checkable()"
    [query]="query()"
    [loadChildren]="load"
    [(expanded)]="expanded"
    [(selected)]="selected"
    [(checked)]="checked"
    (itemPress)="pressed = $event.value"
  />`,
})
class Host {
  readonly checkable = signal(false);
  readonly query = signal("");
  readonly expanded = signal<readonly string[]>([]);
  readonly selected = signal<readonly string[]>([]);
  readonly checked = signal<readonly string[]>([]);
  pressed = "";
  fail = true;
  readonly items: TreeItemInput[] = [
    {
      value: "src",
      label: "src",
      children: [
        { value: "app", label: "App" },
        { value: "button", label: "Button" },
      ],
    },
    { value: "docs", label: "docs", lazy: true },
  ];
  readonly load = async () => {
    if (this.fail) throw new Error("offline");
    return [{ value: "guide", label: "Guide" }];
  };
}

describe("NexaTreeView", () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const row = (value: string) => root.querySelector<HTMLElement>(`[data-value="${value}"]`)!;
    const click = async (value: string) => {
      row(value).click();
      await fixture.whenStable();
    };
    const press = async (key: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
      await fixture.whenStable();
    };
    const values = () =>
      [...root.querySelectorAll("[role=treeitem]")].map((el) => el.getAttribute("data-value"));
    return { fixture, host: fixture.componentInstance, root, row, click, press, values };
  }
  afterEach(() => (document.body.innerHTML = ""));

  it("opens, selects and moves with the keyboard", async () => {
    const { host, root, row, click, press, values } = await setup();
    expect(root.querySelector("[role=tree]")!.getAttribute("aria-label")).toBe("Files");
    await click("src");
    expect(values()).toEqual(["src", "app", "button", "docs"]);
    expect(host.expanded()).toEqual(["src"]);
    row("src").focus();
    await press("ArrowRight");
    await press("Enter");
    expect(host.selected()).toEqual(["app"]);
    expect(host.pressed).toBe("app");
    expect(row("app").tabIndex).toBe(0);
    await press("ArrowLeft");
    await press("ArrowLeft");
    expect(document.activeElement).toBe(row("src"));
    expect(values()).toEqual(["src", "docs"]);
  });

  it("ticks what is inside", async () => {
    const { fixture, host, row, click } = await setup();
    host.checkable.set(true);
    host.expanded.set(["src"]);
    await fixture.whenStable();
    await click("app");
    expect(row("src").getAttribute("aria-checked")).toBe("mixed");
    await click("src");
    expect([...host.checked()].sort()).toEqual(["app", "button", "src"]);
  });

  it("searches", async () => {
    const { fixture, host, root, values } = await setup();
    host.query.set("but");
    await fixture.whenStable();
    expect(values()).toEqual(["src", "button"]);
    host.query.set("zzz");
    await fixture.whenStable();
    expect(root.querySelector("[role=status]")!.textContent).toBe("Nothing found");
  });

  it("fetches rows, and can try again after a failure", async () => {
    const { fixture, host, row, click, values } = await setup();
    const settle = async () => {
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
    };
    await click("docs");
    await settle();
    expect(row("docs").textContent).toContain("Couldn't load");
    expect(host.expanded()).toEqual([]);
    host.fail = false;
    await click("docs");
    await settle();
    expect(values()).toContain("guide");
  });
});
