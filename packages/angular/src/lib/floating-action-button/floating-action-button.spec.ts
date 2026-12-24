import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_FLOATING_ACTION_BUTTON } from "./floating-action-button";

@Component({
  imports: [NEXA_FLOATING_ACTION_BUTTON],
  template: `
    <nexa-floating-action-button label="New note" (pressed)="log.push('note')" />
    <nexa-floating-action-button label="Add" extended>
      <button nexaFabAction (click)="log.push('photo')">Photo</button>
      <button nexaFabAction disabled (click)="log.push('scan')">Scan</button>
    </nexa-floating-action-button>
  `,
})
class Host {
  readonly log: string[] = [];
}

it("NexaFloatingActionButton does its action, or opens more of them", async () => {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const { log } = fixture.componentInstance;
  const [note, add] = root.querySelectorAll<HTMLButtonElement>(".nexa-fab__button");
  expect(note!.getAttribute("aria-label")).toBe("New note");
  expect(note!.hasAttribute("aria-haspopup")).toBe(false);
  note!.click();
  expect(add!.textContent.trim()).toBe("Add");
  expect(add!.getAttribute("aria-expanded")).toBe("false");
  add!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  await fixture.whenStable();
  const items = root.querySelectorAll<HTMLButtonElement>("[role=menuitem]");
  expect(document.activeElement).toBe(items[0]);
  items[1]!.click();
  expect(log).toEqual(["note"]);
  items[0]!.click();
  await fixture.whenStable();
  expect(log).toEqual(["note", "photo"]);
  expect(root.querySelector("[role=menu]")).toBeNull();
  expect(document.activeElement).toBe(add);

  add!.click();
  await fixture.whenStable();
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await fixture.whenStable();
  expect(root.querySelector("[role=menu]")).toBeNull();
  fixture.destroy();
});
