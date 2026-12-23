import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { FileState } from "@nexa-ui/core";
import { NexaFileUpload } from "./file-upload";

@Component({
  imports: [NexaFileUpload],
  template: `
    <nexa-file-upload
      label="Files"
      multiple
      accept=".txt"
      hint="Only text"
      [fileState]="state"
      [(value)]="files"
    />
  `,
})
class Host {
  readonly files = signal<readonly File[]>([]);
  readonly progress = signal<number | null>(null);
  readonly state = (): FileState =>
    this.progress() === null ? {} : { status: "uploading", progress: this.progress()! };
}

const file = (name: string) => new File(["hello"], name, { type: "text/plain", lastModified: 1 });

describe("NexaFileUpload", () => {
  it("takes dropped files, refuses others, and shows progress", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const { files, progress } = fixture.componentInstance;
    const zone = root.querySelector(".nexa-file-upload__zone")!;
    const names = () => [...root.querySelectorAll(".nexa-file-upload__name")].map((name) => name.textContent);
    const drop = async (type: string, ...dropped: File[]) => {
      const dataTransfer = { types: ["Files"], files: dropped, dropEffect: "" };
      zone.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { dataTransfer }));
      await fixture.whenStable();
    };

    await drop("dragenter");
    expect(zone.hasAttribute("data-dragging")).toBe(true);
    await drop("drop", file("a.txt"), file("b.png"));
    expect(zone.hasAttribute("data-dragging")).toBe(false);
    expect(names()).toEqual(["a.txt"]);
    expect(root.querySelector("[role=alert]")!.textContent!.trim()).toBe(
      "b.png is not a kind of file that can be added",
    );
    await drop("drop", file("c.txt"));
    expect(files().map((one) => one.name)).toEqual(["a.txt", "c.txt"]);
    expect(root.querySelector("[role=alert]")).toBeNull();
    progress.set(40);
    await fixture.whenStable();
    expect(root.querySelector("progress")!.value).toBe(40);
    root.querySelector<HTMLElement>("[aria-label='Remove a.txt']")!.click();
    await fixture.whenStable();
    expect(names()).toEqual(["c.txt"]);
  });
});
