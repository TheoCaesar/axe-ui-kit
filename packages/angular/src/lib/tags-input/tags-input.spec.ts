import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { RejectedTag } from "@nexa-ui/core";
import { NexaTagsInput } from "./tags-input";

@Component({
  imports: [NexaTagsInput],
  template: `
    <nexa-tags-input
      label="Tags"
      name="tag"
      max="4"
      clearable
      [(value)]="tags"
      (rejected)="rejected.push($event)"
    />
  `,
})
class Host {
  readonly tags = signal<readonly string[]>(["a", "b"]);
  readonly rejected: RejectedTag[][] = [];
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const field = root.querySelector<HTMLInputElement>(".nexa-input__native")!;
  const type = async (value: string) => {
    field.value = value;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    await fixture.whenStable();
  };
  const press = async (target: Element, key: string) => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  return { fixture, host: fixture.componentInstance, root, field, type, press };
}

describe("NexaTagsInput", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("adds, refuses and shows why", async () => {
    const { host, root, field, type, press } = await setup();
    await type("c");
    await press(field, "Enter");
    expect(host.tags()).toEqual(["a", "b", "c"]);
    expect(field.value).toBe("");
    await type("a,");
    expect(field.value).toBe("a");
    expect(root.querySelector(".nexa-input__error")!.textContent).toBe("a is already there");
    expect(host.rejected).toEqual([[{ tag: "a", reason: "duplicate" }]]);
    await type("d,");
    expect(host.tags()).toHaveLength(4);
    expect(root.querySelector(".nexa-input__count")!.textContent).toBe("4 / 4");
    expect(root.querySelector(".nexa-input__error")).toBeNull();
    expect(root.querySelectorAll("input[name=tag]")).toHaveLength(4);
  });

  it("removes with the keyboard and keeps focus close", async () => {
    const { fixture, host, root, field, press } = await setup();
    field.focus();
    await press(field, "Backspace");
    expect(document.activeElement!.getAttribute("aria-label")).toBe("Remove b");
    await press(document.activeElement!, "ArrowLeft");
    await press(document.activeElement!, "Delete");
    expect(host.tags()).toEqual(["b"]);
    expect(document.activeElement!.getAttribute("aria-label")).toBe("Remove b");
    root.querySelector<HTMLElement>(".nexa-tags-input__clear")!.click();
    await fixture.whenStable();
    expect(host.tags()).toEqual([]);
    expect(document.activeElement).toBe(field);
  });
});
