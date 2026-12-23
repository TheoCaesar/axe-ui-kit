import { FILE_UPLOAD_VARIANTS, INPUT_SIZES, type FileState } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FileUpload } from "./file-upload";

const file = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type });
const files = [
  file("report.pdf", 240_000, "application/pdf"),
  file("a-very-long-name-that-does-not-fit-on-one-line-of-the-list.docx", 1_800_000, "text/plain"),
  file("notes.txt", 900, "text/plain"),
];

const meta = {
  title: "Components/FileUpload",
  component: FileUpload,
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
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Dropzone: Story = {};
export const Button: Story = { args: { variant: "button", labels: { browse: "Choose photos" } } };
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {INPUT_SIZES.map((size) => (
        <FileUpload key={size} {...args} size={size} label={`Size ${size}`} />
      ))}
    </div>
  ),
};

const states: FileState[] = [
  { status: "uploading", progress: 60 },
  { status: "error", error: "The connection was lost" },
  { status: "done" },
];
function Uploading() {
  const [value, setValue] = useState<readonly File[]>(files);
  return (
    <FileUpload
      label="Documents"
      multiple
      value={value}
      onValueChange={setValue}
      fileState={(one) => states[files.indexOf(one)]}
    />
  );
}
export const UploadStates: Story = { render: () => <Uploading /> };
