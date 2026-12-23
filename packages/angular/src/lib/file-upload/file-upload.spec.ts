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

@Component({
  imports: [NexaFileUpload],
  template: `<nexa-file-upload label="Files" multiple maxFiles="3" view="table" preview [(value)]="files" />`,
})
class TableHost {
  readonly files = signal<readonly File[]>([
    file("a.txt"),
    new File(["x"], "b.zip", { type: "application/zip" }),
  ]);
}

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

  it("shows a table with a count, and opens a file", async () => {
    const fixture = TestBed.createComponent(TableHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const click = async (label: string) => {
      document.querySelector<HTMLElement>(`[aria-label='${label}']`)!.click();
      await fixture.whenStable();
    };
    expect([...root.querySelectorAll("th[scope]")].map((head) => head.textContent)).toEqual([
      "Name",
      "Type",
      "Size",
    ]);
    expect(root.querySelector(".nexa-file-upload__summary")!.textContent).toContain("2 of 3 files");
    expect(root.querySelector("[aria-label='Preview b.zip']")).toBeNull();
    await click("Preview a.txt");
    expect(document.querySelector("[role=dialog] h2")!.textContent).toBe("a.txt");
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(document.querySelector("[role=dialog] pre")!.textContent).toBe("hello");
    });
    await click("Close");
    expect(document.querySelector("[role=dialog]")).toBeNull();
    root.querySelector<HTMLElement>(".nexa-file-upload__remove-all")!.click();
    await fixture.whenStable();
    expect(root.querySelector("table")).toBeNull();
  });
});
