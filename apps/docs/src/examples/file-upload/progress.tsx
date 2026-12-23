import type { FileState } from "@nexa-ui/core";
import { FileUpload } from "@nexa-ui/react";
import { useState } from "react";

export default function UploadProgress() {
  const [files, setFiles] = useState<readonly File[]>([]);
  const [states, setStates] = useState(new Map<File, FileState>());

  // Here you would send the file. This only counts to 100.
  const upload = (file: File, progress = 0) => {
    const state: FileState = progress < 100 ? { status: "uploading", progress } : { status: "done" };
    setStates((all) => new Map(all).set(file, state));
    if (progress < 100) setTimeout(() => upload(file, progress + 10), 200);
  };

  return (
    <FileUpload
      label="Documents"
      hint="Nothing leaves this page"
      multiple
      fullWidth
      value={files}
      onValueChange={(next) => {
        for (const file of next) if (!files.includes(file)) upload(file);
        setFiles(next);
      }}
      fileState={(file) => states.get(file)}
    />
  );
}
