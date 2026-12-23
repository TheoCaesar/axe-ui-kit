import { FILE_UPLOAD_VARIANTS, FILE_UPLOAD_VIEWS, INPUT_SIZES } from "@nexa-ui/core";
import { FileUpload } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Photos"),
    hint: text("Images, at most 2 MB"),
    accept: text("image/*"),
    maxSize: number(2_000_000, 500_000, 5_000_000, 500_000),
    variant: oneOf(FILE_UPLOAD_VARIANTS, "dropzone"),
    view: oneOf(FILE_UPLOAD_VIEWS, "list"),
    preview: bool(),
    maxFiles: number(5, 1, 10),
    size: oneOf(INPUT_SIZES, "md"),
    multiple: bool(true),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label", "hint", "accept", "maxSize", "maxFiles", "multiple"],
  render: (props) => <FileUpload {...props} />,
  react: (a) => `<FileUpload${a} />`,
  angular: (a) => `<nexa-file-upload${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
