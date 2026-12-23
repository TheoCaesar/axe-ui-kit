import { FILE_UPLOAD_VARIANTS, INPUT_SIZES, type FileState } from "@nexa-ui/core";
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
};

const file = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type });
const files = [
  file("report.pdf", 240_000, "application/pdf"),
  file("a-very-long-name-that-does-not-fit-on-one-line-of-the-list.docx", 1_800_000, "text/plain"),
  file("notes.txt", 900, "text/plain"),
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
  },
  argTypes: {
    variant: { control: "inline-radio", options: FILE_UPLOAD_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaFileUpload] },
    template: `<nexa-file-upload [label]="label" [helperText]="helperText" [errorText]="errorText" [hint]="hint" [accept]="accept" [maxSize]="maxSize" [multiple]="multiple" [variant]="variant" [size]="size" [disabled]="disabled" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [showList]="showList" />`,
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
