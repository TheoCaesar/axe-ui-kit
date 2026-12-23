import { FILE_UPLOAD_VARIANTS, FILE_UPLOAD_VIEWS, INPUT_SIZES, type FileState } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaFileUpload } from "./file-upload";

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  hint: string;
  accept: string;
  maxSize: number;
  multiple: boolean;
  variant: (typeof FILE_UPLOAD_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  disabled: boolean;
  required: boolean;
  invalid: boolean;
  fullWidth: boolean;
  showList: boolean;
  view: (typeof FILE_UPLOAD_VIEWS)[number];
  preview: boolean;
  maxFiles?: number;
  value?: readonly File[];
  fileState?: (file: File) => FileState | undefined;
};

const file = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type });
const files = [
  file("report.pdf", 240_000, "application/pdf"),
  file("a-very-long-name-that-does-not-fit-on-one-line-of-the-list.docx", 1_800_000, "text/plain"),
  file("notes.txt", 900, "text/plain"),
];
/** A small drawn picture, so the stories need no files of their own. */
const picture = (name: string, color: string) =>
  new File(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="${color}"/><circle cx="430" cy="130" r="60" fill="#fff" opacity=".8"/><path d="M0 400 220 180 360 320 460 240 600 400z" opacity=".35"/></svg>`,
    ],
    name,
    { type: "image/svg+xml" },
  );
const pictures = [
  picture("mountains.svg", "#0369a1"),
  picture("sunset.svg", "#c2410c"),
  picture("forest-in-the-early-morning.svg", "#15803d"),
];
const documents = [
  ...files,
  new File(["# Shopping\n\n- Bread\n- Cheese\n"], "shopping.md", { type: "text/markdown" }),
];
const states: FileState[] = [
  { status: "uploading", progress: 60 },
  { status: "error", error: "The connection was lost" },
  { status: "done" },
];

const meta: Meta<Args> = {
  title: "Components/FileUpload",
  args: {
    label: "Photos",
    helperText: "They are only kept in this page.",
    errorText: "Add at least one photo.",
    hint: "Images, at most 2 MB",
    accept: "image/*",
    maxSize: 2_000_000,
    multiple: true,
    variant: "dropzone",
    size: "md",
    disabled: false,
    required: false,
    invalid: false,
    fullWidth: false,
    showList: true,
    view: "list",
    preview: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: FILE_UPLOAD_VARIANTS },
    view: { control: "inline-radio", options: FILE_UPLOAD_VIEWS },
    maxFiles: { control: { type: "number", min: 1 } },
    size: { control: "inline-radio", options: INPUT_SIZES },
  },
  render: (args) => ({
    props: { maxFiles: undefined, value: [], fileState: undefined, ...args },
    moduleMetadata: { imports: [NexaFileUpload] },
    template: `<nexa-file-upload [label]="label" [helperText]="helperText" [errorText]="errorText" [hint]="hint" [accept]="accept" [maxSize]="maxSize" [multiple]="multiple" [variant]="variant" [size]="size" [disabled]="disabled" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [showList]="showList" [view]="view" [preview]="preview" [maxFiles]="maxFiles" [value]="value" [fileState]="fileState" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Dropzone: Story = {};
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Button: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaFileUpload] },
    template: `<nexa-file-upload label="Photos" variant="button" multiple [labels]="{ browse: 'Choose photos' }" />`,
  }),
};
export const NamesOnly: Story = {
  args: { label: "Documents", view: "names", variant: "button", accept: "", value: documents },
};
/** Click on a picture to see it big. */
export const Gallery: Story = {
  parameters: { layout: "padded" },
  args: { view: "gallery", preview: true, maxFiles: 6, value: pictures },
};
export const Table: Story = {
  parameters: { layout: "padded" },
  args: {
    label: "Documents",
    view: "table",
    preview: true,
    maxFiles: 10,
    accept: "",
    hint: "At most 10 files",
    value: [...documents, pictures[0]!],
    fileState: (one: File) => states[files.indexOf(one)],
  },
};
/** Try to add another one. */
export const MaximumReached: Story = { args: { maxFiles: 3, value: pictures, preview: true } };
export const UploadStates: Story = {
  render: () => ({
    props: { files, fileState: (one: File) => states[files.indexOf(one)] },
    moduleMetadata: { imports: [NexaFileUpload] },
    template: `<nexa-file-upload label="Documents" multiple [value]="files" [fileState]="fileState" />`,
  }),
};
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: INPUT_SIZES },
    moduleMetadata: { imports: [NexaFileUpload] },
    template: `<div style="display: grid; gap: 16px; justify-items: start">
      @for (one of sizes; track one) {
        <nexa-file-upload [errorText]="errorText" [hint]="hint" [accept]="accept" [maxSize]="maxSize" [multiple]="multiple" [variant]="variant" [disabled]="disabled" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [showList]="showList" [size]="one" [label]="'Size ' + one" />
      }
    </div>`,
  }),
};
