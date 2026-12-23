import { FileUpload } from "@nexa-ui/react";

export default function UploadButton() {
  return (
    <FileUpload
      label="Profile photo"
      variant="button"
      accept="image/*"
      maxSize={2_000_000}
      helperText="At most 2 MB."
      labels={{ browse: "Choose a photo" }}
    />
  );
}
