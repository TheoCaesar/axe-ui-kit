import { describe, expect, it, vi } from "vitest";
import {
  addFiles,
  attachDropzone,
  formatFileSize,
  FILE_UPLOAD_LABELS,
  getFileKindLabel,
  getFilePreviewKind,
  getFileSummary,
  getFileUploadClassName,
  getRejectionMessages,
  isFileAccepted,
  isImageFile,
  syncFileInput,
  type FileLike,
} from "./file-upload";

const file = (name: string, size = 1000, type = ""): FileLike => ({ name, size, type, lastModified: 1 });
const photo = file("a.png", 5000, "image/png");
const pdf = file("b.PDF", 3_000_000, "application/pdf");

describe("which files can be added", () => {
  it("reads accept like the browser does", () => {
    expect(isFileAccepted(photo, undefined)).toBe(true);
    expect(isFileAccepted(photo, "image/*")).toBe(true);
    expect(isFileAccepted(pdf, "image/*, .pdf")).toBe(true);
    expect(isFileAccepted(pdf, "image/*")).toBe(false);
    expect(isFileAccepted(pdf, "application/pdf")).toBe(true);
    // A kind that only starts the same is another kind.
    expect(isFileAccepted(file("x", 1, "imagery/png"), "image/*")).toBe(false);
  });

  it("replaces a single file and adds to several", () => {
    expect(addFiles([photo], [pdf]).files).toEqual([pdf]);
    expect(addFiles([photo], [pdf], { multiple: true }).files).toEqual([photo, pdf]);
    const two = addFiles([], [photo, pdf]);
    expect(two.files).toEqual([photo]);
    expect(two.rejected[0]).toMatchObject({ reason: "too-many", message: "Only one file can be added" });
  });

  it("says why a file is refused", () => {
    const rules = { multiple: true, accept: "image/*,.pdf", maxSize: 2_000_000, minSize: 100, maxFiles: 2 };
    const { files, rejected } = addFiles(
      [photo],
      [
        pdf,
        file("c.txt"),
        file("d.png", 5, "image/png"),
        photo,
        file("e.png", 500, "image/png"),
        file("f.png", 600, "image/png"),
      ],
      rules,
    );
    expect(files).toHaveLength(2);
    expect(rejected.map((one) => one.reason)).toEqual([
      "too-large",
      "type",
      "too-small",
      "duplicate",
      "too-many",
    ]);
    expect(rejected[0]!.message).toBe("b.PDF is larger than 2 MB");
    expect(getRejectionMessages([...rejected, ...rejected])).toHaveLength(5);
  });

  it("keeps the old file when the new one is refused", () => {
    const files = [photo];
    expect(addFiles(files, [pdf], { validate: () => "No PDFs" })).toMatchObject({
      files,
      rejected: [{ reason: "invalid", message: "No PDFs" }],
    });
  });
});

describe("texts", () => {
  it("writes sizes for people", () => {
    expect(formatFileSize(0)).toBe("0 bytes");
    expect(formatFileSize(999)).toBe("999 bytes");
    expect(formatFileSize(1500)).toBe("1.5 kB");
    expect(formatFileSize(2_400_000)).toBe("2.4 MB");
    expect(formatFileSize(24_000_000)).toBe("24 MB");
    expect(formatFileSize(2_400_000, "nl-NL")).toBe("2,4 MB");
  });
  it("knows what it can show, and names the kind", () => {
    const one = (name: string, type = "") => ({ name, type, size: 1_000_000 });
    expect(
      [
        one("a.svg", "image/svg+xml"),
        one("a.mp4", "video/mp4"),
        one("a.pdf", "application/pdf"),
        one("a.html", "text/html"),
        one("a.json", "application/json"),
        one("notes.md"),
        one("a.zip", "application/zip"),
        one("a.tiff", "image/tiff"),
      ].map(getFilePreviewKind),
    ).toEqual(["image", "video", "pdf", "text", "text", "text", null, null]);
    expect([one("a.b.pdf"), one("photo", "image/png"), one(".env")].map(getFileKindLabel)).toEqual([
      "PDF",
      "PNG",
      "",
    ]);
    expect(getFileSummary([one("a"), one("b")], 5, FILE_UPLOAD_LABELS)).toBe("2 of 5 files · 2 MB");
    expect(getFileSummary([one("a")], undefined, FILE_UPLOAD_LABELS)).toBe("1 file · 1 MB");
  });

  it("knows pictures and class names", () => {
    expect(isImageFile(photo)).toBe(true);
    expect(isImageFile(file("x.svg", 1, "image/svg+xml"))).toBe(true);
    expect(isImageFile(file("x.tiff", 1, "image/tiff"))).toBe(false);
    expect(getFileUploadClassName({ variant: "button", invalid: true })).toBe(
      "nexa-file-upload nexa-file-upload--button nexa-file-upload--md nexa-file-upload--view-list nexa-file-upload--invalid",
    );
  });
  it("does nothing in a place without DataTransfer", () => {
    const input = { files: null };
    vi.stubGlobal("DataTransfer", undefined);
    syncFileInput(input, [photo]);
    expect(input.files).toBeNull();
    vi.unstubAllGlobals();
  });
});

describe("attachDropzone", () => {
  const setup = (disabled = false) => {
    const zone = new EventTarget();
    const onDragChange = vi.fn();
    const onFiles = vi.fn();
    const detach = attachDropzone(zone, { isDisabled: () => disabled, onDragChange, onFiles });
    const fire = (type: string, types = ["Files"], extra = {}) => {
      const event = Object.assign(new Event(type, { cancelable: true }), {
        dataTransfer: { types, files: [photo], dropEffect: "" },
        ...extra,
      });
      zone.dispatchEvent(event);
      return event;
    };
    return { onDragChange, onFiles, detach, fire };
  };

  it("counts, so moving over what is inside doesn't flicker", () => {
    const { fire, onDragChange, onFiles } = setup();
    fire("dragenter");
    fire("dragenter");
    fire("dragleave");
    expect(onDragChange.mock.calls).toEqual([[true]]);
    expect(fire("dragover").dataTransfer.dropEffect).toBe("copy");
    expect(fire("drop").defaultPrevented).toBe(true);
    expect(onDragChange).toHaveBeenLastCalledWith(false);
    expect(onFiles).toHaveBeenCalledWith([photo]);
  });

  it("leaves dragged text alone, and refuses files when disabled", () => {
    expect(setup().fire("dragover", ["text/plain"]).defaultPrevented).toBe(false);
    const { fire, onFiles, onDragChange } = setup(true);
    fire("dragenter");
    // The browser may not open the file either.
    expect(fire("drop").defaultPrevented).toBe(true);
    expect(onFiles).not.toHaveBeenCalled();
    expect(onDragChange).not.toHaveBeenCalledWith(true);
  });

  it("takes pasted files", () => {
    const { fire, onFiles, detach } = setup();
    fire("paste", [], { clipboardData: { files: [pdf] } });
    expect(onFiles).toHaveBeenCalledWith([pdf]);
    detach();
    fire("paste", [], { clipboardData: { files: [pdf] } });
    expect(onFiles).toHaveBeenCalledTimes(1);
  });
});
