import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_CHIP } from "./chip";

@Component({
  imports: [NEXA_CHIP],
  template: `
    <nexa-chip class="plain">Plain</nexa-chip>
    <nexa-chip class="action" clickable (chipClick)="clicks = clicks + 1"><i nexaChipStart></i>Add</nexa-chip>
    <nexa-chip class="filter" selectable [(selected)]="on">In stock</nexa-chip>
    <nexa-chip class="link" href="/docs" disabled>Docs</nexa-chip>
    <nexa-chip-group class="sizes" aria-label="Size" selection="single" size="lg" [(value)]="size">
      <nexa-chip value="s">Small</nexa-chip>
      <nexa-chip value="m">Medium</nexa-chip>
    </nexa-chip-group>
    <nexa-chip-group class="tags" aria-label="Tags">
      @for (tag of tags(); track tag) {
        <nexa-chip removable (removed)="remove(tag)">{{ tag }}</nexa-chip>
      }
    </nexa-chip-group>
  `,
})
class Host {
  clicks = 0;
  readonly on = signal(false);
  readonly size = signal<readonly string[]>(["m"]);
  readonly tags = signal(["a", "b"]);
  remove(tag: string) {
    this.tags.update((all) => all.filter((one) => one !== tag));
  }
}

describe("NexaChip", () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const get = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
    return { fixture, host: fixture.componentInstance, root, get };
  }

  it("is text, a button or a link", () => {
    const { host, get } = setup();
    expect(get(".plain").querySelector("button")).toBeNull();
    expect(get(".plain .nexa-chip__label").textContent).toBe("Plain");
    get(".action button").click();
    expect(host.clicks).toBe(1);
    expect(get(".action .nexa-chip__start i")).not.toBeNull();
    expect(get(".link a").hasAttribute("href")).toBe(false);
    expect(get(".link a").getAttribute("aria-disabled")).toBe("true");
  });

  it("switches on through [(selected)]", () => {
    const { fixture, host, get } = setup();
    expect(get(".filter button").getAttribute("aria-pressed")).toBe("false");
    get(".filter button").click();
    fixture.detectChanges();
    expect(host.on()).toBe(true);
    expect(get(".filter button").getAttribute("aria-pressed")).toBe("true");
    expect(get(".filter").classList.contains("nexa-chip--selected")).toBe(true);
  });

  it("chooses in a group, which also sets the look", () => {
    const { fixture, host, root } = setup();
    const [small, medium] = Array.from(root.querySelectorAll<HTMLElement>(".sizes button"));
    expect(medium?.getAttribute("aria-pressed")).toBe("true");
    small?.click();
    fixture.detectChanges();
    expect(host.size()).toEqual(["s"]);
    expect(medium?.getAttribute("aria-pressed")).toBe("false");
    expect(root.querySelectorAll(".sizes .nexa-chip--lg")).toHaveLength(2);
  });

  it("removes with the button or a key, and keeps focus in the group", async () => {
    const { fixture, host, root, get } = setup();
    document.body.append(root);
    await fixture.whenStable();
    const button = get<HTMLButtonElement>(".tags button");
    expect(button.getAttribute("aria-label")).toBe("Remove");
    expect(button.getAttribute("aria-labelledby")?.split(" ")).toHaveLength(2);
    button.focus();
    button.click();
    fixture.detectChanges();
    expect(host.tags()).toEqual(["b"]);
    await Promise.resolve();
    const next = get(".tags button");
    expect(document.activeElement).toBe(next);
    next.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true }));
    fixture.detectChanges();
    expect(host.tags()).toEqual([]);
    await Promise.resolve();
    expect(document.activeElement).toBe(get(".tags"));
  });
});
