import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FileUpload } from "./file-upload";

afterEach(cleanup);
const file = (name: string, size = 10, type = "text/plain") =>
  new File([new Uint8Array(size)], name, { type, lastModified: 1 });
const field = () => screen.getByLabelText<HTMLInputElement>(/Files/, { selector: "input" });
const names = () => [...document.querySelectorAll(".nexa-file-upload__name")].map((name) => name.textContent);
const choose = (...files: File[]) => fireEvent.change(field(), { target: { files } });

describe("<FileUpload>", () => {
  it("adds, refuses and removes files", () => {
    const onValueChange = vi.fn();
    const onReject = vi.fn();
    render(
      <FileUpload label="Files" multiple maxSize={1000} onValueChange={onValueChange} onReject={onReject} />,
    );
    const small = file("a.txt");
    choose(small, file("big.txt", 2000));
    expect(names()).toEqual(["a.txt"]);
    expect(onValueChange).toHaveBeenLastCalledWith([small]);
    expect(screen.getByRole("alert").textContent).toBe("big.txt is larger than 1 kB");
    expect(onReject.mock.calls[0]![0][0].reason).toBe("too-large");
    choose(file("b.txt"));
    expect(names()).toEqual(["a.txt", "b.txt"]);
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Remove a.txt" }));
    expect(names()).toEqual(["b.txt"]);
    expect(document.activeElement).toBe(field());
  });

  it("takes dropped files, and shows that it will", () => {
    render(<FileUpload label="Files" accept=".txt" hint="Only text" />);
    const zone = document.querySelector(".nexa-file-upload__zone")!;
    const dataTransfer = { types: ["Files"], files: [file("a.txt"), file("b.png")], dropEffect: "" };
    fireEvent.dragEnter(zone, { dataTransfer });
    expect(zone.hasAttribute("data-dragging")).toBe(true);
    expect(zone.textContent).toContain("Let go to add");
    fireEvent.drop(zone, { dataTransfer });
    expect(zone.hasAttribute("data-dragging")).toBe(false);
    expect(names()).toEqual(["a.txt"]);
    expect(screen.getByRole("alert").textContent).toBe("b.png is not a kind of file that can be added");
  });

  it("shows how far a file is", () => {
    const [a, b, c] = [file("a.txt"), file("b.txt"), file("c.txt", 1500)];
    render(
      <FileUpload
        label="Files"
        multiple
        value={[a!, b!, c!]}
        fileState={(one) =>
          one === a
            ? { status: "uploading", progress: 40 }
            : one === b
              ? { status: "error", error: "No connection" }
              : { status: "done" }
        }
      />,
    );
    expect(screen.getByRole<HTMLProgressElement>("progressbar", { name: "Uploading a.txt" }).value).toBe(40);
    const texts = [...document.querySelectorAll(".nexa-file-upload__meta")].map((meta) => meta.textContent);
    expect(texts).toEqual(["10 bytes", "No connection", "1.5 kB · Uploaded"]);
  });

  it("shows only names, a gallery or a table, with a count", () => {
    const files = [file("a.txt"), file("b.txt")];
    const setup = (view: "names" | "gallery" | "table") => (
      <FileUpload
        label="Files"
        multiple
        maxFiles={3}
        view={view}
        defaultValue={files}
        fileState={(one) => (one === files[1] ? { status: "error", error: "No connection" } : undefined)}
      />
    );
    const { rerender } = render(setup("names"));
    expect(names()).toEqual(["a.txt", "b.txt"]);
    expect(document.querySelector(".nexa-file-upload__preview")).toBeNull();
    const meta = () =>
      [...document.querySelectorAll(".nexa-file-upload__meta")].map((one) => one.textContent);
    expect(meta()).toEqual(["No connection"]);
    rerender(setup("table"));
    expect(screen.getAllByRole("columnheader").map((head) => head.textContent)).toEqual([
      "Name",
      "Type",
      "Size",
      "Status",
    ]);
    expect(meta()).toEqual(["Ready", "No connection"]);
    expect(document.querySelector(".nexa-file-upload__summary")!.textContent).toContain("2 of 3 files");
    fireEvent.click(screen.getByRole("button", { name: "Remove all" }));
    expect(names()).toEqual([]);
  });

  it("opens a file that a browser can show", async () => {
    const zip = new File(["x"], "a.zip", { type: "application/zip" });
    render(<FileUpload label="Files" multiple preview defaultValue={[file("a.txt"), zip]} />);
    expect(screen.queryByRole("button", { name: "Preview a.zip" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Preview a.txt" }));
    const dialog = screen.getByRole("dialog", { name: "a.txt" });
    await waitFor(() => expect(dialog.querySelector("pre")!.textContent).not.toBe(""));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("can't be used when disabled", () => {
    render(<FileUpload label="Files" disabled variant="button" labels={{ browse: "Choose" }} />);
    expect(field().disabled).toBe(true);
    const zone = document.querySelector(".nexa-file-upload__zone")!;
    act(() => {
      fireEvent.drop(zone, { dataTransfer: { types: ["Files"], files: [file("a.txt")] } });
    });
    expect(names()).toEqual([]);
    expect(zone.textContent).toBe("Choose");
  });
});
