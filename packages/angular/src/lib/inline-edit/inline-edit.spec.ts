import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { NexaInlineEdit } from "./inline-edit";

@Component({
  imports: [NexaInlineEdit, ReactiveFormsModule],
  template: `
    <nexa-inline-edit label="Name" [(value)]="name" [validate]="validate" />
    <nexa-inline-edit label="Text" multiline [saveOnBlur]="false" [formControl]="control" />
  `,
})
class Host {
  readonly name = signal("Roadmap");
  readonly control = new FormControl("A");
  readonly validate = (value: string) => (value ? null : "Give it a name");
}

async function setup(index: number) {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root = (fixture.nativeElement as HTMLElement).querySelectorAll("nexa-inline-edit")[index]!;
  const field = () => root.querySelector<HTMLInputElement>(".nexa-inline-edit__field")!;
  const open = async () => {
    root.querySelector<HTMLButtonElement>(".nexa-inline-edit__view")!.click();
    await fixture.whenStable();
  };
  const type = (value: string) => {
    field().value = value;
    field().dispatchEvent(new Event("input"));
  };
  const key = async (name: string, ctrlKey = false) => {
    field().dispatchEvent(new KeyboardEvent("keydown", { key: name, ctrlKey, bubbles: true }));
    await fixture.whenStable();
  };
  return { fixture, host: fixture.componentInstance, root, field, open, type, key };
}

describe("NexaInlineEdit", () => {
  it("saves with Enter, cancels with Escape, and gives the focus back", async () => {
    const { fixture, host, root, field, open, type, key } = await setup(0);
    expect(root.textContent).toContain("Edit Name: Roadmap");
    await open();
    expect(document.activeElement).toBe(field());
    type("Plan");
    await key("Enter");
    expect(host.name()).toBe("Plan");
    expect(document.activeElement).toBe(root.querySelector(".nexa-inline-edit__view"));
    await open();
    type("X");
    await key("Escape");
    expect(host.name()).toBe("Plan");
    fixture.destroy();
  });

  it("says what is wrong, and saves by leaving", async () => {
    const { fixture, host, root, field, open, type, key } = await setup(0);
    await open();
    type("");
    await key("Enter");
    expect(root.querySelector("[role=alert]")!.textContent).toBe("Give it a name");
    expect(field().getAttribute("aria-invalid")).toBe("true");
    type("B");
    field().blur();
    await fixture.whenStable();
    expect(host.name()).toBe("B");
    expect(root.querySelector("[role=alert]")).toBeNull();
    fixture.destroy();
  });

  it("works in a form, with several lines", async () => {
    const { fixture, host, root, field, open, type, key } = await setup(1);
    expect(root.querySelector(".nexa-inline-edit__value")!.textContent).toBe("A");
    await open();
    type("B");
    await key("Enter");
    expect(field().tagName).toBe("TEXTAREA");
    await key("Enter", true);
    expect(host.control.value).toBe("B");
    expect(host.control.touched).toBe(true);
    await open();
    type("C");
    field().blur();
    await fixture.whenStable();
    expect(host.control.value).toBe("B");
    host.control.disable();
    await fixture.whenStable();
    expect(root.querySelector<HTMLButtonElement>(".nexa-inline-edit__view")!.disabled).toBe(true);
    fixture.destroy();
  });
});
