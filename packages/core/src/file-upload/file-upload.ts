import type { InputSize } from "../input/input";
import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless FileUpload: choose files with a button, or drop or paste them.
 * It keeps the list; sending the files to a server is up to the app.
 *
 * Anatomy:
 *
 *   div.nexa-file-upload
 *     label.nexa-input__label
 *     div.nexa-file-upload__zone              data-dragging while files hang above it
 *       input.nexa-file-upload__native        type="file"; covers the zone, so all of it can be clicked
 *       span.nexa-file-upload__icon
 *       span.nexa-file-upload__title          "Drop files here or browse"
 *       span.nexa-file-upload__hint           "Images, at most 2 MB"
 *     div.nexa-input__footer                  helper or error text
 *     div.nexa-file-upload__summary           "2 of 5 files", and a button to remove all
 *     ul.nexa-file-upload__list               or a table with view="table"
 *       li.nexa-file-upload__file             data-status
 *         img|span.nexa-file-upload__preview
 *         span.nexa-file-upload__details      name, size and error
 *           button.nexa-file-upload__open     with `preview`: opens the file in a dialog
 *         progress.nexa-file-upload__progress
 *         button.nexa-file-upload__remove
 */

export const FILE_UPLOAD_VARIANTS = ["dropzone", "button"] as const;
export type FileUploadVariant = (typeof FILE_UPLOAD_VARIANTS)[number];
export const FILE_UPLOAD_VIEWS = ["list", "names", "gallery", "table"] as const;
/** How the chosen files look. "names" is only the names, "gallery" is big pictures. */
export type FileUploadView = (typeof FILE_UPLOAD_VIEWS)[number];

/** The parts of the browser's File used here. */
export interface FileLike {
  readonly name: string;
  readonly size: number;
  readonly type: string;
  readonly lastModified?: number;
}

export interface FileUploadOptions {
  /** A big area to drop files on, or only a button. */
  variant?: FileUploadVariant;
  /** How the chosen files look: with details, only names, big pictures, or a table. */
  view?: FileUploadView;
  size?: InputSize;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;
}

export const FILE_UPLOAD_DEFAULTS: Required<FileUploadOptions> = {
  variant: "dropzone",
  view: "list",
  size: "md",
  disabled: false,
  required: false,
  invalid: false,
  fullWidth: false,
};

export interface FileUploadRules<F extends FileLike = FileLike> {
  /** Kinds of files, as in HTML: "image/*,.pdf". */
  accept?: string;
  /** More than one file. */
  multiple?: boolean;
  maxFiles?: number;
  /** Sizes in bytes. 2 MB is 2_000_000. */
  maxSize?: number;
  minSize?: number;
  /** Return a text that says why a file can't be added, or null when it is fine. */
  validate?: (file: F) => string | null | undefined;
}

export type FileRejection = "type" | "too-large" | "too-small" | "too-many" | "duplicate" | "invalid";

export interface RejectedFile<F extends FileLike = FileLike> {
  file: F;
  reason: FileRejection;
  /** Ready to show: "photo.png is larger than 2 MB". */
  message: string;
}

export interface FileUploadLabels {
  title: string;
  titleMultiple: string;
  /** The underlined word after the title. */
  browse: string;
  /** While files hang above the zone. */
  drop: string;
  remove: string;
  removeAll: string;
  preview: string;
  closePreview: string;
  /** Above the files: "2 of 5 files". */
  count: (count: number, max?: number) => string;
  /** Heads of the table. */
  name: string;
  kind: string;
  size: string;
  status: string;
  /** In the table, for a file that isn't being sent yet. */
  ready: string;
  files: string;
  uploading: string;
  done: string;
  type: (name: string) => string;
  tooLarge: (name: string, size: string) => string;
  tooSmall: (name: string, size: string) => string;
  tooMany: (max: number) => string;
  duplicate: (name: string) => string;
}

export const FILE_UPLOAD_LABELS: FileUploadLabels = {
  title: "Drop a file here or",
  titleMultiple: "Drop files here or",
  browse: "browse",
  drop: "Let go to add",
  remove: "Remove",
  removeAll: "Remove all",
  preview: "Preview",
  closePreview: "Close",
  count: (count, max) =>
    max === undefined ? `${count} ${count === 1 ? "file" : "files"}` : `${count} of ${max} files`,
  name: "Name",
  kind: "Type",
  size: "Size",
  status: "Status",
  ready: "Ready",
  files: "Files",
  uploading: "Uploading",
  done: "Uploaded",
  type: (name) => `${name} is not a kind of file that can be added`,
  tooLarge: (name, size) => `${name} is larger than ${size}`,
  tooSmall: (name, size) => `${name} is smaller than ${size}`,
  tooMany: (max) => (max === 1 ? "Only one file can be added" : `No more than ${max} files can be added`),
  duplicate: (name) => `${name} was already added`,
};

export const FILE_UPLOAD_CLASS = "nexa-file-upload";
/** Path data (24×24 grid, 2px stroke). */
export const FILE_UPLOAD_ICON_PATH = "M12 16V4m0 0L7 9m5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2";
export const FILE_ICON_PATH = "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5";

export function getFileUploadClassName(options: FileUploadOptions = {}): string {
  const o = resolveOptions(FILE_UPLOAD_DEFAULTS, options);
  return cx(
    FILE_UPLOAD_CLASS,
    `${FILE_UPLOAD_CLASS}--${o.variant}`,
    `${FILE_UPLOAD_CLASS}--${o.size}`,
    `${FILE_UPLOAD_CLASS}--view-${o.view}`,
    o.disabled && `${FILE_UPLOAD_CLASS}--disabled`,
    o.invalid && `${FILE_UPLOAD_CLASS}--invalid`,
    o.fullWidth && `${FILE_UPLOAD_CLASS}--full-width`,
  );
}

/** The same rules as the browser's file window. Dropped files don't go through that, so check them here. */
export function isFileAccepted(file: FileLike, accept: string | undefined): boolean {
  const kinds = (accept ?? "").split(",").flatMap((kind) => kind.trim().toLowerCase() || []);
  if (kinds.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return kinds.some((kind) => {
    if (kind.startsWith(".")) return name.endsWith(kind);
    if (kind === "*" || kind === "*/*") return true;
    return kind.endsWith("/*") ? type.startsWith(kind.slice(0, -1)) : type === kind;
  });
}

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

/** 2_400_000 becomes "2.4 MB", written for the language. */
export function formatFileSize(bytes: number, locale = "en-US"): string {
  const power = bytes < 1000 ? 0 : Math.min(UNITS.length - 1, Math.floor(Math.log10(bytes) / 3));
  const amount = bytes / 1000 ** power;
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: UNITS[power],
    unitDisplay: power === 0 ? "long" : "short",
    maximumFractionDigits: amount < 10 && power > 0 ? 1 : 0,
  }).format(amount);
}

function isSameFile(a: FileLike, b: FileLike): boolean {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
}

/**
 * Adds files to the list, and says which ones can't be added and why. Without
 * `multiple` a new file takes the place of the old one.
 */
export function addFiles<F extends FileLike>(
  files: readonly F[],
  incoming: readonly F[],
  rules: FileUploadRules<F> = {},
  labels: Partial<FileUploadLabels> = {},
  locale?: string,
): { files: readonly F[]; added: F[]; rejected: RejectedFile<F>[] } {
  const texts = resolveOptions(FILE_UPLOAD_LABELS, labels);
  const { multiple = false, minSize, maxSize } = rules;
  const max = multiple ? (rules.maxFiles ?? Infinity) : 1;
  const kept = multiple ? files : [];
  const added: F[] = [];
  const rejected: RejectedFile<F>[] = [];
  const reject = (file: F, reason: FileRejection, message: string) =>
    rejected.push({ file, reason, message });

  for (const file of incoming) {
    const invalid = rules.validate?.(file);
    if (!isFileAccepted(file, rules.accept)) reject(file, "type", texts.type(file.name));
    else if (maxSize !== undefined && file.size > maxSize)
      reject(file, "too-large", texts.tooLarge(file.name, formatFileSize(maxSize, locale)));
    else if (minSize !== undefined && file.size < minSize)
      reject(file, "too-small", texts.tooSmall(file.name, formatFileSize(minSize, locale)));
    else if (invalid) reject(file, "invalid", invalid);
    else if ([...kept, ...added].some((other) => isSameFile(other, file)))
      reject(file, "duplicate", texts.duplicate(file.name));
    else if (kept.length + added.length >= max) reject(file, "too-many", texts.tooMany(max));
    else added.push(file);
  }
  return { files: added.length ? [...kept, ...added] : files, added, rejected };
}

/** The messages to show, each one once. */
export function getRejectionMessages(rejected: ReadonlyArray<{ message: string }>): string[] {
  return [...new Set(rejected.map((one) => one.message))];
}

export type FileStatus = "ready" | "uploading" | "done" | "error";

/** What the app knows about a file while sending it. */
export interface FileState {
  status?: FileStatus;
  /** 0 to 100. Without it the bar moves without an end. */
  progress?: number;
  error?: string;
}

export type FilePreviewKind = "image" | "video" | "audio" | "pdf" | "text";

/** How a browser can show a file, or null when it can't. */
export function getFilePreviewKind(file: FileLike): FilePreviewKind | null {
  const type = file.type.toLowerCase();
  if (isImageFile(file)) return "image";
  const kind = /^(video|audio|text)\//.exec(type)?.[1];
  if (kind) return kind as FilePreviewKind;
  if (type === "application/pdf") return "pdf";
  // HTML and code are shown as text, never run.
  return /[/+](json|xml|javascript)$/.test(type) || /\.(txt|md|csv|log|json|ya?ml)$/i.test(file.name)
    ? "text"
    : null;
}
/** No more than this many bytes of a text file are shown. */
export const FILE_PREVIEW_TEXT_LIMIT = 100_000;

/** "PDF" for "report.pdf". Without an ending in the name: the last part of the type. */
export function getFileKindLabel(file: FileLike): string {
  const ending = /[^.]\.([a-z0-9]{1,8})$/i.exec(file.name)?.[1] ?? file.type.split("/")[1] ?? "";
  return ending.toUpperCase();
}

/** "2 of 5 files · 1.4 MB" */
export function getFileSummary(
  files: readonly FileLike[],
  max: number | undefined,
  labels: Pick<FileUploadLabels, "count">,
  locale?: string,
): string {
  const total = files.reduce((sum, file) => sum + file.size, 0);
  return `${labels.count(files.length, max)} · ${formatFileSize(total, locale)}`;
}

export function isImageFile(file: FileLike): boolean {
  // The kinds every browser can show. An SVG in an <img> can't run anything.
  return /^image\/(png|jpe?g|gif|webp|avif|bmp|svg\+xml)$/i.test(file.type);
}

interface TransferLike {
  readonly types: ArrayLike<string>;
  readonly files: ArrayLike<unknown>;
  dropEffect: string;
}
interface TransferEvent {
  readonly dataTransfer: TransferLike | null;
  preventDefault(): void;
}
interface PasteEvent {
  readonly clipboardData: { readonly files: ArrayLike<unknown> } | null;
  preventDefault(): void;
}

/**
 * Lets files be dropped on an element, and pasted while something in it has
 * focus. Enter and leave are counted, because the browser also sends them for
 * every element inside.
 */
export function attachDropzone(
  zone: EventSource,
  config: {
    isDisabled: () => boolean;
    onDragChange: (dragging: boolean) => void;
    onFiles: (files: ArrayLike<unknown>) => void;
  },
): () => void {
  let depth = 0;
  const hasFiles = (event: TransferEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files");
  const reset = () => {
    depth = 0;
    config.onDragChange(false);
  };
  const onEnter = (event: TransferEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth += 1;
    if (depth === 1 && !config.isDisabled()) config.onDragChange(true);
  };
  const onOver = (event: TransferEvent) => {
    if (!hasFiles(event)) return;
    // Without this the browser would open the file, also when we are disabled.
    event.preventDefault();
    event.dataTransfer!.dropEffect = config.isDisabled() ? "none" : "copy";
  };
  const onLeave = (event: TransferEvent) => {
    if (!hasFiles(event)) return;
    depth = Math.max(0, depth - 1);
    if (depth === 0) config.onDragChange(false);
  };
  const onDrop = (event: TransferEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    reset();
    if (!config.isDisabled() && event.dataTransfer!.files.length) config.onFiles(event.dataTransfer!.files);
  };
  const onPaste = (event: PasteEvent) => {
    if (config.isDisabled() || !event.clipboardData?.files.length) return;
    event.preventDefault();
    config.onFiles(event.clipboardData.files);
  };

  zone.addEventListener("dragenter", onEnter);
  zone.addEventListener("dragover", onOver);
  zone.addEventListener("dragleave", onLeave);
  zone.addEventListener("drop", onDrop);
  zone.addEventListener("paste", onPaste);
  return () => {
    zone.removeEventListener("dragenter", onEnter);
    zone.removeEventListener("dragover", onOver);
    zone.removeEventListener("dragleave", onLeave);
    zone.removeEventListener("drop", onDrop);
    zone.removeEventListener("paste", onPaste);
  };
}

/**
 * Puts the list in the native field, so a plain HTML form sends it. A browser
 * only allows that through a DataTransfer; where that is missing, nothing happens.
 */
export function syncFileInput(input: { files: unknown }, files: readonly unknown[]): void {
  const Transfer = (
    globalThis as { DataTransfer?: new () => { items: { add(file: unknown): void }; files: unknown } }
  ).DataTransfer;
  if (!Transfer) return;
  try {
    const transfer = new Transfer();
    for (const file of files) transfer.items.add(file);
    input.files = transfer.files;
  } catch {
    // An old browser: the app still has the list.
  }
}
